import "/public/css/registration.css";
import { updateNavBar } from "./components/navbar.js";
import {exists, saveAccount, setUser} from "./utilities/user-controller.js";
import Account from "./models/Account.js";
import {hashPassword} from "./utilities/encrypt-util.js";

export default function renderRegistrationPage(
    element = document.createElement("div")
){
  updateNavBar({
    showBackButton: true,
    title: "Register"
  });

  element.innerHTML =
    `
    <div class="registration-page">
      <div class="register-box">
        <h1>Sign Up</h1>
        <form id="registerForm">
          <input type="text" id="username" placeholder="Username" required />
          <input type="email" id="email" placeholder="Parent Email Address" required />
          <div class="password-wrapper">
            <input type="password" id="password" placeholder="Password" required />
<!--        <span class="toggle-password">👁</span>-->
          </div>
          <div class="password-wrapper">
            <input type="password" id="confirmPassword" placeholder="Confirm Password" required />
<!--        <span class="toggle-password">👁</span>-->
          </div>
          <button type="submit" class="register-btn">Sign Up</button>
        </form>
        <a href="/hub" id="guest-btn" class="guest-link">Proceed as Guest</a>
      </div>
    </div>
`
  ;

  document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    const userTaken = await exists(username);
    if (userTaken) {
      alert("Username is already taken, please try a new username!");
      return;
    }

          try {
            //id for new user generated while saving to db
            let newAccount = new Account({
              id: -1,
              username: username,
              email: email,
              password: hashPassword(password),
              credits: 0
            });

      newAccount = await saveAccount(newAccount);
      setUser(newAccount);
    } catch (error) {
      alert(error.error);
      return;
    }

    alert("Registration successful! Redirecting to game hub...");
    window.location.href = "/";
  });

  return element;
}
