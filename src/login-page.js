"use strict";
// TODO - what is this page for if we have the home-page
/*
 Filename:    home-page.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Home Page Component
              Acts like a "Page" and can be used in the router in main.js
*/
import '/public/css/guestLogin.css';
import {router} from "./main.js";
import {login, setUser} from "./utilities/user-controller.js";
import {updateNavBar} from "./components/navbar.js";

/**
 * Render function to inject content into an HTML element
 * @param {*} element - HTML element target container
 * @param {*} params - optional values, objects, or functions needed to render on the page
 */
export default function renderLogInPage(
  element = document.createElement('div'), /*default - new div element*/
  params = {title:'Login'} /*default - object with title property*/
) {
  updateNavBar({hidden: true});
  //set the content for the home page
  element.innerHTML = `
    <div class="login-container">
      <div class="card">
        <h1 class="mb-4">Welcome!</h1>
        <p>Login or Continue as a guest to play games with default settings.</p>
        <!--input boxes-->
        <label for="username"></label>
        <input type="text" id="username" placeholder="username">
        <label for="password"></label>
        <input type="password" id="password" placeholder="password"/>
        <div class="container-href"><a href="">Forgot Password?</a></div>
        <button id="login-btn" class="btn btn-login w-100">Sign In</button>

        <button id="create-btn" class="btn btn-create w-100">Create Account</button>
        <!-- Guest Login  -->
        <div class="container-href">
          <a href="/hub" id="guest-link">Proceed as Guest</a>
        </div>
      </div>
    </div>
       <!-- Guest Login Button -->
    `;

  //add click handler for login button
  const navLogin = element.querySelector('#login-btn');
  if (navLogin) {
    navLogin.addEventListener('click', async () => {
      await handleLogin();
    });

    const passwordField = element.querySelector('#password');
    if (passwordField) {
      passwordField.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') {
          await handleLogin();
        }
      });
    }
  }

  document.getElementById("create-btn").addEventListener("click", () => {
    window.location.href = "/register";
  });

  //return the element in case it is needed for further logic
  return element;
};

async function handleLogin() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  if (username === '' || password === '') {
    alert("Please enter username and password!");
    return;
  }

  const foundUser = await login(username, password);

  if (foundUser === null) {
    alert("Account not found or credentials incorrect!");
    return;
  }

  //set user cookie and active account
  setUser(foundUser);

  //navigate back to page and reshow navbar
  router.navigate('/hub');
}
