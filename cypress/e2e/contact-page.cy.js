/// <reference types="cypress" />

// Welcome to Cypress!
//
// This spec file contains a variety of sample tests
// for a few counting buttons on the contact page
// the power of writing tests in Cypress.
//
// To learn more about how Cypress works and
// what makes it such an awesome testing tool,
// please read our getting started guide:
// https://on.cypress.io/introduction-to-cypress

describe('contact page test', () => {
    beforeEach(() => {
        // Cypress starts out with a blank slate for each test
        // so we must tell it to visit our website with the `cy.visit()` command.
        // Since we want to visit the same URL at the start of all our tests,
        // we include it in our beforeEach function so that it runs before each test
        cy.visit(`http://localhost:5173/contact`)
    })

    it('displays 3 buttons with count 0', () => {
        // We use the `cy.get()` command to get all elements that match the selector.
        // Then, we use `should` to assert that there are two matched items,
        // which are the two default items. .as('btns') creates an alias called @btns
        cy.get('button.btn').as('btns').should('have.length', 3)


        //OPTIONAL explicitly declare the expected text
        const expectedInnerText = `count is 0`;

        // We can go even further and check that the default todos each contain
        // the correct text. We use the `first`,eq, and `last`  functions
        // to get just the first, second and last matched elements individually,
        // and then perform an assertion with `should`. .eq(1) gets the second button
        cy.get('@btns').first().should('have.text', expectedInnerText)
        cy.get('@btns').eq(1).should('have.text', expectedInnerText)
        cy.get('@btns').last().should('have.text', expectedInnerText)

        //TODO RE-write above to use a loop - NOTE: using  .each
        cy.get('@btns').each(($btn) => {
            expect($btn.text()).to.eq(expectedInnerText);
        })
    })

    it('increases the count of the first 2 buttons with a shared counter', () => {
        // click the first button 3 times  and ensure count matches what is expected  (except the last time)
        for(let i = 0 ; i < 4 ; i++) {

            //OPTIONAL explicitly declare the expected text
            const expectedInnerText = `count is ${i}`;

           //find the button and ensure innerText 'have.text' matches expected then click to increment the count
            // A specific selector that matches only 1 element - no need for .first .last or .eq
            cy.get('button.btn:nth-child(1)').should('have.text', expectedInnerText).click();
        }

        //find second  button and ensure innerText 'have.text' matches expected then click to increment the count
        cy.get('button.btn:nth-child(2)').should('have.text', 'count is 0')
            .click(); // count should be 5 after click

        // click the second button 3 times  and ensure count matches what is expected  (except the last time)
        for(let i = 5 ; i < 7 ; i++) {

            //OPTIONAL explicitly declare the expected text
            const expectedInnerText = `count is ${i}`;

            //find the button and ensure innerText 'have.text' matches expected then click to increment the count
            // A specific selector that matches only 1 element - no need for .first .last or .eq
            cy.get('button.btn:nth-child(2)').should('have.text', expectedInnerText).click();
        }

    })

})
