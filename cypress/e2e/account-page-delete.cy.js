/// <reference types="cypress" />

describe('Story 9: Player Delete Account', () => {
  const testUsername = 'delete_test_user_' + Date.now();
  const testPassword = 'test1234';

  it('registers, deletes account, and confirms it cannot log in again', () => {
    // Step 1: Register a new account
    cy.visit('http://localhost:5173/register');
    cy.get('#username').type(testUsername);
    cy.get('#email').type(`${testUsername}@example.com`);
    cy.get('#password').type(testPassword);
    cy.get('#confirmPassword').type(testPassword);
    cy.get('.register-btn').click();

    // Step 2: Should redirect to hub or homepage
    cy.url().should('include', '/hub');

    // Step 3: Go to account page from dropdown
    cy.get('.account-toggle img').trigger('mouseover');
    cy.get('.dropdown-menu').invoke('show');
    cy.contains('a.dropdown-item', 'Account').click();
    cy.url().should('include', '/account');

    // Step 4: Enter current password and delete account
    cy.get('#password-display').type(testPassword);
    cy.get('#delete-btn').click();
    cy.get('#deleteModal').should('be.visible');
    cy.get('#confirmDelete').click();

    // Step 5: Confirm deletion animation and redirect
    cy.get('#nukeAnimation').should('be.visible');
    cy.wait(3500); // wait for animation and redirect
    cy.url().should('include', '/login');

    // Step 6: Attempt to log in again
    cy.get('#username').type(testUsername);
    cy.get('#password').type(testPassword);
    cy.get('#login-btn').click();

    // Step 7: Confirm login failed by staying on login page
    cy.url().should('include', '/login');
  });
});
