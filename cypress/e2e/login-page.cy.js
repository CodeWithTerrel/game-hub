/*
 Filename:    login-page.cy.js
 Student:     Mark Ivanin (ivanin0501)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-23
 Purpose:     E2E Testing: Guest Access
*/

// /*Login --> Guest --> Game Selection*/
describe('Login Page navigation to game selection as guest', () => {
  beforeEach(() => {
    //what happens before every test
    cy.visit("http://localhost:5173/login");
  });

  it('displays the login form', () => {
    cy.contains('Welcome!');
    cy.get('input[placeholder="username"]').should('exist');
    cy.get('input[placeholder="password"]').should('exist');
    cy.contains('Forgot Password?').should('exist');
    cy.contains('Sign In').should('exist');
    cy.contains('Create Account').should('exist');
    cy.contains('Proceed as Guest').should('exist');
  });


  /*Explain: what happens guest access is clicked */
  it('should allow guest access and redirect to game selection', () => {
    cy.contains("Proceed as Guest").click(); //user click
    cy.url().should("include", "/hub");
  });
});

/*Login --> Guest --> Game Selection --> Twenty-Total*/
describe('Login Page navigation to game selection as guest and access twenty-total', () => {
  beforeEach(() => {
    //what happens before every test
    cy.visit("http://localhost:5173/login");
  });

  it('should bring player to twenty total game', () => {
    cy.contains("Proceed as Guest").click(); //user click
    cy.contains("Twenty Total").click(); //user click
    cy.url().should("include", "/twenty-total") //check correct url
  });
});

/*Login --> Guest --> Game Selection --> Memory Match*/
describe('Login Page navigation to game selection as guest and access memory match', () => {
  beforeEach(() => {
    //what happens before every test
    cy.visit("http://localhost:5173/login");
  });

  it('should bring player to memory match game', () => {
    cy.contains("Proceed as Guest").click(); //user click
    cy.contains("Memory").click(); //user click
    cy.url().should("include", "/memory") //check correct url
  });
});



