/*
 Filename:    main.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Main Component
              Acts like a router loading the other pages and rendering them
*/

import Navigo from 'navigo';  //Documentation: https://github.com/krasimir/navigo/blob/master/DOCUMENTATION.md
import renderProductPage from './product-page.js';
import renderContactPage from './contact-page.js';
import renderNavBar from './components/navbar.js';
import renderTwentyTotalPage from './twenty-total-page.js';
import renderMemoryPage from "./memory-page.js";
import renderLogInPage from './login-page.js';
import renderRegistrationPage from "./registration-page.js";
import renderGameHub from "./game-hub.js";
import {isSignedIn} from "./utilities/user-controller.js";
import renderStatsPage from "./stats-page.js";
import renderAccountPage from "./account-page.js";
import renderCreditShopPage from "./credit-shop-page.js";

const appElement = document.querySelector('#app');
const navElement = document.querySelector('.navbar');

// Create an instance of the Navigo library used to route to different "Pages"
// Make it export so that we can call it from other classes as it is a "Singleton-style router"
export const router = new Navigo("/", { linksSelector: "a" });

router.notFound(() => { // this is like the default case statement in a switch statement
  appElement.innerHTML = `
<div class="bg-warning">
  <h1>NOT FOUND</h1>
  <a href="/">Go back Home</a>
</div>
`});

// add a hook to dynamically render the navbar before routing to pages except for login
// on the login page we want to hide the navbar if it is being shown
router.hooks({
  before(done) {
    renderNavBar(navElement);
    done();
  }
});

// connect the routes with the appropriate page module - this is like a switch statement
// see documentation at https://github.com/krasimir/navigo/blob/master/DOCUMENTATION.md
router
  .on('/index.html', () => router.navigate('/'))
  .on('/product', (url) => renderProductPage(appElement, { title: 'Product List', pageNum: url.params?.page ?? 1 }))
  .on('/product/page/:pageNum', (url) => { console.log(url); renderProductPage(appElement, { title: 'Product List', pageNum: url.data.pageNum }) })
  .on('/contact', (url) => renderContactPage(appElement, { title: 'Contact Us' }))
  .on('/hub', (url) => renderGameHub(appElement))
  .on('/twenty-total', (url) => renderTwentyTotalPage(appElement))
  .on('/memory', (url) => renderMemoryPage(appElement))
  .on('/account', () => renderAccountPage(appElement))
  .on('/statistics', (url) => {
    if (isSignedIn())
    {
      renderStatsPage(appElement);
    }
    else
    {
      //if a guest tries to access the stats page from the url, they will be redirected to login page instead
      router.navigate('/login');
    }
  })
  .on('/credit-shop', () => {
    if (isSignedIn())
    {
      renderCreditShopPage(appElement);
    }
    else
    {
      router.navigate("/login");
    }
  })
  .on('/login', (url) => {
    if (isSignedIn()) router.navigate('/hub');
    else renderLogInPage(appElement);
  })
  .on('/register', () => renderRegistrationPage(appElement))
  .on(() => router.navigate('/login'))
  .resolve();// execute the JS module to render the page
