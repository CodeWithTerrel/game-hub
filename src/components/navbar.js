/*
 Filename:    navbar.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Nav Bar Component
              A reusable component that can be injected many times on the different "Pages"
*/

import {router} from "../main.js";
import "/public/css/navbar.css";
import {isSignedIn, account, setUser} from "../utilities/user-controller.js";

/**
 * Render function to inject content into an HTML element
 * @param {*} element - css selector of element to inject content
 * @param {*} params - optional values, objects, or functions needed to render on the page
 */
export default function renderNavBar(
  element = document.createElement('nav'), /* default new nav element*/
  params = {} /* default empty object*/
) {
  element.setAttribute('id', 'navbar');
  element.setAttribute('class', 'navbar navbar-expand-lg custom-navbar');
  element.setAttribute('data-bs-theme', 'dark');
  //set the content of the nav bar - see also Bootstrap examples and documentation
  element.innerHTML = `
    <div class="container-fluid">
        <a class="navbar-brand" href="/hub">
            <img src="/images/Saskatchewan-polytechnic-logo-navbar.png" width="100" height="60"
             class="logo" alt="Saskatchewan Polytechnic"/>
        </a>

        <div id="navContent" class="d-flex flex-wrap flex-grow-1 align-items-center">
            <button id="nav-back" class="btn nav-btn">&lt; Back</button>
            <h1 id="nav-title" class="nav-title flex-grow-1 px-4">Welcome!</h1>
            <!-- GUEST ACCESS -->
            <div id="nav-guest">
                <p>Playing as guest</p>
                <button id="nav-guest-login" class="btn nav-btn">Log in</button>
            </div>

            <!-- USER ACCOUNT -->
            <div id="nav-user" class="d-flex align-items-center gap-4">
                <div class="credit-boxes">
                    <a class="credit-box" id="credits" href="/credit-shop" title="Go to Credit Shop">
                        💰<strong>Credit:</strong> $<span id="displayCredits">0</span>
                    </a>
                    <a class="credit-box" id="pending" href="/credit-shop" title="Go to Credit Shop">
                        ⏳<strong>Pending:</strong> $25
                    </a>
                </div>

                <div class="account-dropdown">
                    <a class="navbar-brand account-toggle" href="#">
                        <img src="/images/female-avatar-girl-face-woman-user-9.svg" width="120" height="80"
                        class="logo vanilla" alt="User Profile" />
                    </a>
                    <div class="dropdown-menu">
                    <p id="nav-username">Loading...</p>
                        <a href="/account" class="dropdown-item">Account</a>
                        <a href="/statistics" id="nav-stats" class="dropdown-item">Statistics</a>
                        <a href="/login" class="dropdown-item" id="nav-logout">Log out</a>
                    </div>
                </div>
            </div>
        </div>
`;

  const backButton = element.querySelector('#nav-back');
  if (backButton) {
    backButton.addEventListener('click', () => {
      window.history.back(); // Go to the previous page
    });
  }

  const navLogin = element.querySelector('#nav-guest-login');
  if (navLogin) {
    navLogin.addEventListener('click', () => {
      router.navigate("/login");
    });
  }

  const navLogout = element.querySelector('#nav-logout');
  if (navLogout) {
    navLogout.addEventListener('click', () => {
      setUser(null);
    });
  }

  const navStats = element.querySelector('#nav-stats');
  if (navStats) {
    navStats.addEventListener('click', () => {
      router.navigate('/statistics');
    });
  }

  // hide/show guest or user section of navbar if user found in cookies
  if (isSignedIn()) {
    hideGuestSection();

    account.then(account => {
      if (!account) {
        // failed to get account, show guest
        hideUserSection();
        hideGuestSection(false);
        return;
      }

      document.getElementById("nav-username").innerText = "Hello " + account.username;

      updateUserProfile(account);
    });
  } else {
    hideUserSection();
  }

  //hide back button by default
  hideBackButton();

  //show the bar if it was hidden prior
  hideNavBar(false);

  //return the element in case it is needed for further logic
  return element;
}

/**
 * Updates the appearance of the navbar.
 * @param {{
 *   hidden?: boolean,
 *   title?: string,
 *   showBackButton?: boolean
 * }} params
 */
export function updateNavBar(params = {}) {
  if ('hidden' in params) {
    hideNavBar(params.hidden);
  }
  if ('title' in params) {
    setTitle(params.title);
  }
  if ('showBackButton' in params) {
    hideBackButton(!params.showBackButton);
  }
}
/**
 * Will refresh credits on the nav bar in realtime
 */
export function updateUserProfile(account) {
  const displayCredits = document.getElementById('displayCredits');
  /****************** TESTING: Credits realtime ******************/
  //get credit value for initial page render
  displayCredits.textContent = account.credits;
}

function setTitle(newTitle) {
  document.getElementById('nav-title').innerText = newTitle;
}

function hideBackButton(hidden=true) {
  const button = document.getElementById('nav-back');
  button.hidden = hidden;
}

function hideNavBar(hidden=true) {
  const nav = document.getElementById('navbar');
  if (nav !== null) {
    nav.hidden = hidden;
  }
}

function hideGuestSection(hidden=true) {
  const guestSection = document.getElementById('nav-guest');
  guestSection.hidden = hidden;
}

function hideUserSection(hidden=true) {
  const userSection = document.getElementById('nav-user');
  userSection.hidden = hidden;
}
