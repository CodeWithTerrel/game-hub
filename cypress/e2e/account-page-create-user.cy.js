/// <reference types="cypress" />

describe('Story 5: Player Registration', () => {
  const uniqueUsername = 'reg_test_user_' + Date.now();
  const password = 'test1234';

  it('registers a new user and redirects to hub', () => {
    cy.visit('http://localhost:5173/register');

    // Fill out form
    cy.get('#username').type(uniqueUsername);
    cy.get('#email').type(`${uniqueUsername}@example.com`);
    cy.get('#password').type(password);
    cy.get('#confirmPassword').type(password);

    // Submit
    cy.get('.register-btn').click();

    // Wait for redirect
    cy.url().should('include', '/hub');
  });

  it('fails to register with an existing username', () => {
    cy.visit('http://localhost:5173/register');

    // Use the same username again
    cy.get('#username').type(uniqueUsername);
    cy.get('#email').type(`${uniqueUsername}2@example.com`);
    cy.get('#password').type(password);
    cy.get('#confirmPassword').type(password);

    cy.get('.register-btn').click();

    // Check for duplicate username alert
    cy.on('window:alert', (str) => {
      expect(str).to.include('Username is already taken');
    });

    // Still on registration page
    cy.url().should('include', '/register');
  });

  it('shows error when passwords do not match', () => {
    cy.visit('http://localhost:5173/register');

    cy.get('#username').type('newMismatchUser');
    cy.get('#email').type('mismatch@example.com');
    cy.get('#password').type('test1234');
    cy.get('#confirmPassword').type('differentPassword');

    cy.get('.register-btn').click();

    cy.on('window:alert', (str) => {
      expect(str).to.include('Passwords do not match');
    });

    cy.url().should('include', '/register');
  });
});
