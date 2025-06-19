/// <reference types="cypress" />

describe('Story 8: Password Change', () => {
  const username = 'pw_test_user_' + Date.now();
  const oldPassword = 'test1234';
  const newPassword = 'newpass456';

  it('registers a user, changes the password, and logs in with the new one', () => {
    // Step 1: Register
    cy.visit('http://localhost:5173/register');
    cy.get('#username').type(username);
    cy.get('#email').type(`${username}@example.com`);
    cy.get('#password').type(oldPassword);
    cy.get('#confirmPassword').type(oldPassword);
    cy.get('.register-btn').click();

    // Step 2: Should land on hub
    cy.url().should('include', '/hub');

    // Step 3: Navigate to account page
    cy.get('.account-toggle img').trigger('mouseover');
    cy.get('.dropdown-menu').invoke('show');
    cy.contains('a.dropdown-item', 'Account').click();
    cy.url().should('include', '/account');

    // Step 4: Enter current password and show it
    cy.get('#password-display').type(oldPassword);
    cy.get('#togglePassword').click();
    cy.get('#password-display').should('have.attr', 'type', 'text');

    // Step 5: Type new password + confirm
    cy.get('#new-password').type(newPassword);
    cy.get('#confirm-password').type(newPassword);
    cy.get('#save-btn').click();

    // Step 6: Wait for reload and log out
    cy.wait(2000);
    cy.get('.account-toggle img').trigger('mouseover');
    cy.get('.dropdown-menu').invoke('show');
    cy.get('#nav-logout').click();

    // Step 7: Log in with new password
    cy.visit('http://localhost:5173/login');
    cy.get('#username').type(username);
    cy.get('#password').type(newPassword);
    cy.get('#login-btn').click();

    // Step 8: Confirm login success
    cy.url().should('include', '/hub');
  });
});
