/// <reference types="cypress" />

describe('Story 17: System Linked Navigation Bar', () => {

  const login = () => {
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.visit('http://localhost:5173/login');
    cy.get('#username').type('test');
    cy.get('#password').type('1234');
    cy.get('#login-btn').click();
    cy.url().should('include', '/hub');
  };

  const proceedGuest = () => {
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.visit('http://localhost:5173/login');
    cy.get('#guest-link').click();
  }

  it('Log in and checks that guest section is hidden', () => {
    login();
    cy.get('#nav-user').should('be.visible');
    cy.get('#nav-guest').should('not.be.visible');
  });

  it('Proceed as guest and check that user section is hidden', () => {
    proceedGuest();
    cy.get('#nav-guest').should('be.visible');
    cy.get('#nav-user').should('not.be.visible');
  });

  it('Log in and log back out', () => {
    login();
    cy.get('.dropdown-menu').invoke('show');
    cy.get('#nav-logout').click();
    cy.url().should('include', '/login');
  });

  it('Log in and ensure account dropdown options are present', () => {
    login();

    // Hover over avatar to trigger dropdown
    cy.get('.account-toggle img')
      .should('be.visible')
      .trigger('mouseover');

    // Make dropdown visible and verify its items
    cy.get('.dropdown-menu').invoke('show');
    cy.get('.dropdown-menu').should('be.visible').within(() => {
      cy.contains('a.dropdown-item', 'Account').should('exist');
      cy.contains('a.dropdown-item', 'Statistics').should('exist');
      cy.contains('a.dropdown-item', 'Log out').should('exist');
    });
  });

  it('Log in and navigate to account page and back to hub with back button', () => {
    login();

    // Go to account page
    cy.get('.dropdown-menu').invoke('show');
    cy.contains('a.dropdown-item', 'Account').click();
    cy.url().should('include', '/account');

    // Use back button
    cy.get('#nav-back').click();
    cy.url().should('include', '/hub');
  });

  it('Log in and navigate to statistics page and back with back button', () => {
    login();

    cy.get('.dropdown-menu').invoke('show');
    cy.contains('a.dropdown-item', 'Statistics').click();
    cy.url().should('include', '/statistics');

    //use back button
    cy.get('#nav-back').click();
    cy.url().should('include', '/hub');
  });
});
