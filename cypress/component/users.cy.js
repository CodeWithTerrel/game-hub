import {
  deleteUser,
  getUser,
  getUserByUsername,
  saveAccount,
  setUser,
  updateUser
} from "../../src/utilities/user-controller.js";
import Account from "../../src/models/Account.js";
import {hashPassword} from "../../src/utilities/encrypt-util.js";
import {deleteStats} from "../../src/utilities/stats-controller.js";

describe('user controller tests', () => {
  beforeEach(() => {
    cy.clearCookies()
  });

  it('gets test user with id 2 and make sure the username is correct', () => {
    getUser(2).then((user) => {
      expect(user.username).equal('test');
    });
  });

  it('gets test user by username and make sure the username is correct', () => {
    getUserByUsername("test").then((user) => {
      expect(user.username).equal('test');
    });
  });

  it('sets user as test user and checks the cookies have been updated', () => {
    getUser(2).then((user) => {
      setUser(user);
      cy.getCookie('user').equal(2);
    });
  });

  it('creates a new account and makes sure its in the database', () => {
    const user = new Account({
      username: "test1",
      password: "1234",
      credits: 0
    });

    saveAccount(user);

    getUserByUsername("test1").then((user) => {
      expect(user.username).equal('test1');
    });
  });

  it('updates account password and makes sure it has been updated', () => {
    getUserByUsername("test1").then((user) => {
      user.password = hashPassword("1234567")
      updateUser(user).then((user) => {
        expect(user.password).equal(hashPassword("1234567"));
      })
    })
  });

  it('deletes an account and makes sure its removed from database', () => {
    getUserByUsername("test1").then((user) => {
      deleteUser(user.id);
      deleteStats(user.id);
    });

    getUserByUsername("test1").then((user) => {
      expect(user).equal(null);
    });
  })
});
