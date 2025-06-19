import {readCookie, setCookie} from "./cookie-util.js";
import Account from "../models/Account.js";
import {updateUserProfile} from "../components/navbar.js";
import {verifyPasswordToHash} from "./encrypt-util.js";
import {setNewStats} from "./stats-controller.js";

const ACCOUNT_EXPIRY_DAYS = 7;

/** @type {number} */
export let userId = Number(readCookie("user"));
/** @type {Promise<Account | null>} */
export let account = findUser();

export function isSignedIn() {
  return !isNaN(userId);
}

/**
 * This method will attempt to find a "logged in" user
 * This method will attempt to get a cookies from the users browser for the last logged in account
 * @returns {Promise<Account | null>}
 */
export async function findUser() {
  if (!isSignedIn()) {
    console.log("USER-CONTROLLER: No account found!");
    return null;
  }

  const user = await getUser(userId);
  // account not found, sign out
  if (!user) {
    setUser(null);
  }

  return user;
}

/**
 * Fetches user information matching the given query.
 * @param {string} query
 * @returns {Promise<UserData | UserData[] | null>}
 */
function fetchUsers(query = "") {
  return fetch(`/api/users${query}`)
    .then(response => {
      if (!response.ok) {
        console.error("UNABLE TO FIND USER, REPORT TO ADMINISTRATOR");
        throw new Error("User not found in database");
      }

      return response.json();
    })
    .catch(error => {
      // console.error(error);
      return null;
    });
}

/**
 * This method will get a user by their id
 * @param {number} id
 * @returns {Promise<Account>}
 */
export async function getUser(id) {
  //fetch user json
  /** @type {UserData} */
  const user = await fetchUsers(`/${id}`);

  if (user == null) {
    console.log(`UNABLE TO FIND USER WITH ID ${id}`);
    return null;
  }

  return new Account(user);
}

/**
 * This method will get a user by their username
 * @param {string} username
 * @returns {Promise<Account>}
 */
export async function getUserByUsername(username) {
  //fetch user json
  /** @type {UserData[]} */
  const users = await fetchUsers(`?username=${encodeURIComponent(username)}`);

  if (users == null || users.length === 0) {
    console.log(`NO USERS FOUND WITH USERNAME '${username}'`);
    return null;
  }

  const user = users[0];
  return new Account(user);
}

/**
 * This method will set the passed user as the "logged in" user
 * If `null` is passed, attempts to remove any user cookie from the browser.
 * This will set a cookie into the users browser to be read in the future
 * @param {Account} newAccount
 */
export function setUser(newAccount) {
  if (newAccount === null) {
    setCookie("user", "", -1);
    userId = undefined;
  } else {
    setCookie("user", newAccount.id, ACCOUNT_EXPIRY_DAYS);
    userId = newAccount.id;
  }
  account = Promise.resolve(newAccount);
}

/**
 * Updates the local account information to reflect the given user information.
 * @param {Account} newAccount
 */
export function updateAccount(newAccount) {
  account = Promise.resolve(newAccount);
  updateUserProfile(newAccount);
}

/**
 * Checks if a given username matches a username already claimed by a user in the system.
 * @param {string} username
 * @returns {Promise<boolean>}
 */
export async function exists(username) {
  const users = await fetchUsers();
  return users.some(user => user.username === username);
}

/**
 * Saves a new account to a database and returns the response indicating if saved successfully
 * @param {Account} account
 * @returns {Promise<Account>}
 */
export async function saveAccount(account) {
  //find and set max id for new account
  const users = await fetchUsers();

  let maxId = 0;
  await users.forEach(user => {
    if (user.id > maxId) {
      maxId = user.id;
    }
  });

  account.id = maxId + 1;
  await setNewStats(account.id);
  return await updateUser(account, "POST");
}

/**
 * Saves the account information to the database using the given method and returns the updated account.
 * @param {Account} newAccount
 * @param {string} [method]
 * @returns {Promise<Account>} the updated user account
 */
export async function updateUser(newAccount, method = "PUT") {
  // specify the user for PUT and PATCH requests
  let url = method === "POST" ? "/api/users" : `/api/users/${newAccount.id}`;

  const user = await fetch(url, {
    method: method,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(newAccount)
  })
    .then(response => response.json())
    .catch(error => {
      throw new Error("Unable to save new account, Error: " + error.message);
    });

  newAccount = new Account(user);

  // if this is the current user...
  if (newAccount.id === userId) {
    // update local account and profile to reflect the new account info
    updateAccount(newAccount);
  }

  return newAccount;
}

/**
 * This is a method to log a user into the system.
 * This is a temporary prototype method, in the future there will be credential encryption.
 * @param {string} username
 * @param {string} password
 * @returns {Promise<Account>}
 */
export async function login(username, password) {
  const user = await getUserByUsername(username);

  if (user === null) {
    return null;
  }

  return verifyPasswordToHash(password, user.password) ? user : null;
}

/**
 * Deletes the user from the database and clears local session.
 * @param {number} userId
 * @returns {Promise<void>}
 */
export async function deleteUser(userId) {
  const url = `/api/users/${userId}`;

  await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json"
    }
  })
    .then(response => {
      if (!response.ok) throw new Error("Failed to delete user.");
    })
    .catch(error => {
      throw new Error("Unable to delete account, Error: " + error.message);
    });

  // Clear session after deletion
  setUser(null);
}
