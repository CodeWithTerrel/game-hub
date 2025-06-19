/// <reference types="cypress" />

// Welcome to Cypress!
//
// This spec file contains a variety of sample tests
// for a products list
// the power of writing tests in Cypress.
//
// To learn more about how Cypress works and
// what makes it such an awesome testing tool,
// please read our getting started guide:
// https://on.cypress.io/introduction-to-cypress

import expectedProducts from '../fixtures/expected-products-by-page.json';
describe('product page tests', () => {


    it('displays the title, page number and 5 items sorted by title then by price when page 1 loads', () => {
        //PRE-CONDITION - each test has to go to a different URL so move the precondition into the test case
        cy.visit(`http://localhost:5173/product`)

        // ensure title matches the regular expression that allows for unknown number of spaces and brackets
        cy.get('h1').invoke('text') // get innerText fist
            .should('match', /Product\s+List\s+\(page 1\)/) //try to find `Product List (page 1)`

        //get all li tags in the ol tag (exclude li from navbar) - allow 7.5 seconds for product list to load
        cy.get('ol li', {timeout:7500}).should($items=>{
            expect($items).to.have.length(5); //expect only 5 li on the page

            /*IMPORTANT: product-list.cy.js already tests that all fields are display correctly
            ENSURE the products are sorted on the title and price for the first page
            Since there are enough items to test sort order we can
            make and use a fixture named expected-products-sort-order-page1.json*/

            /*Scrape the elements in the product list to get a JS Array of objects
            need to look like the following
            [
                  {
                    "title": "👁❤U Body Wash",
                    "price": "$10.99"
                  },
               ...
            ]
            */
            const actualProductsPage1 =  $items.map((i, li) => {
                //return a new JS object literal with the expected properties
                return {
                    "title": li.querySelector('.fw-bold').innerText, /* title is in div with .fw-bold class*/
                    "price": li.querySelector('.badge').innerText /*price is in span with .badge class*/
                }
            }).get(); // .get() returns JS Array instead of JQuery

            //expect actual products scraped from the html to be the same as the expected fixture
            expect(actualProductsPage1).to.deep.eq(expectedProducts.page1);
        })

    })

    it('displays the title, page number and 5 items sorted by title then by price when page 2 loads', () => {
        //PRE-CONDITION - each test has to go to a different URL so move the precondition into the test case
        cy.visit(`http://localhost:5173/product?page=2`)

        // ensure title matches the regular expression that allows for unknown number of spaces and brackets
        cy.get('h1').invoke('text') // get innerText fist
            .should('match', /Product\s+List\s+\(page 2\)/) //try to find `Product List (page 2)`

        //get all li tags in the ol tag (exclude li from navbar) - allow 7.5 seconds for product list to load
        cy.get('ol li', {timeout:7500}).should($items=>{
            expect($items).to.have.length(5); //expect only 5 li on the page

            /*IMPORTANT: product-list.cy.js already tests that all fields are display correctly
            ENSURE the products are sorted on the title and price for the first page
            Since there are enough items to test sort order we can
            make and use a fixture named expected-products-sort-order-page1.json*/

            // Scrape the elements in the product list to get a JS Array of objects
            const actualProductsPage1 =  $items.map((i, li) => {
                //return a new JS object literal with the expected properties
                return {
                    "title": li.querySelector('.fw-bold').innerText, /* title is in div with .fw-bold class*/
                    "price": li.querySelector('.badge').innerText /*price is in span with .badge class*/
                }
            }).get(); // .get() returns JS Array instead of JQuery

            //expect actual products scraped from the html to be the same as the expected fixture
            expect(actualProductsPage1).to.deep.eq(expectedProducts.page2);
        })

    })

    it('displays the title, page number and 2 items sorted by title then by price when page 3 loads', () => {
        //PRE-CONDITION - each test has to go to a different URL so move the precondition into the test case
        cy.visit(`http://localhost:5173/product?page=3`)

        // ensure title matches the regular expression that allows for unknown number of spaces and brackets
        cy.get('h1').invoke('text') // get innerText fist
            .should('match', /Product\s+List\s+\(page 3\)/) //try to find `Product List (page 3)`

        //get all li tags in the ol tag (exclude li from navbar) - allow 7.5 seconds for product list to load
        cy.get('ol li', {timeout:7500}).should($items=>{
            expect($items).to.have.length(2); //expect only 2 li on the page

            // Scrape the elements in the product list to get a JS Array of objects
            const actualProductsPage1 =  $items.map((i, li) => {
                //return a new JS object literal with the expected properties
                return {
                    "title": li.querySelector('.fw-bold').innerText, /* title is in div with .fw-bold class*/
                    "price": li.querySelector('.badge').innerText /*price is in span with .badge class*/
                }
            }).get(); // .get() returns JS Array instead of JQuery

            //expect actual products scraped from the html to be the same as the expected fixture
            expect(actualProductsPage1).to.deep.eq(expectedProducts.page3);
        })
    })
});
