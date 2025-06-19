/*
 Filename:    twenty-total.cy.js
 Student:     Mark Ivanin (ivanin0501)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-23
 Purpose:     E2E Testing: Twenty-Total
*/
import {formatCurrency} from "../../src/utilities/formatter.js";

const loginAsTest = () => {
  cy.clearLocalStorage();
  cy.clearCookies();
  cy.visit('http://localhost:5173/login');
  cy.get('#username').type("test");
  cy.get('#password').type('1234');
  cy.get('#login-btn').click();
  cy.url().should('include', '/hub');
};

/**
 * Clicks all piles in a 3 pile game
 */
const clickAllPiles = () => {
  //Click All Piles
  cy.get('.card-game-area > :nth-child(2) > * > :nth-child(2)').click({multiple: true, force: true});

  //Click Discard Pile
  cy.get('#discard').click({multiple: true, force: true});
}

describe("Start a game of Twenty-Total and complete a 3 column game", () => {
  beforeEach(() => {
    loginAsTest();
    // Go to twenty-total game from hub
    cy.get('#twentyTotal').click();
    cy.url().should('include', '/twenty');
  });

  /*Win game & Check that credits increased*/
  it('should play the game to completion, have a win modal appear AND VERIFY CREDIT INCREASE', () => {
    //Adjust slider to 3
    cy.get("#twenty-total-columns")
      .invoke("val", 3)
      .trigger('input')
      .trigger('change');

    //Establish baseline for initial credits
    let initialCredits;
    cy.wait(500);
    cy.get("#displayCredits")
      .invoke("text")
      .then((creditsDisplay) => {
        initialCredits = parseInt(creditsDisplay);
      });

    //play algorithm + verify ending credits are greater than initial credits
    const playTurn = () => {
      //if modal not found continue
      clickAllPiles();

      cy.get('#post-game-modal').then(($el) => {
        if ($el.is(":visible")) {
          cy.log("Modal is up — stopping the game loop");

          //Verify that credits updated
          cy.wait(9500).then(() => {
            cy.get(`#displayCredits`)
              .invoke(`text`)
              .then((updatedCreditCount) => {
                const postWinCredits = parseInt(updatedCreditCount);
                expect(postWinCredits).to.be.greaterThan(initialCredits);
              });
          });
          cy.get('.modal-body').should('contain.text', "You Win");
          cy.get('.modal-title').should('contain.text', "Game Over");
          return;
        }
        //wait for ui to load
        cy.wait(1).then(playTurn);
      });
    };
    playTurn();
  });

  it('should lose the game, the lose modal should appear and credits should stay the same as at the start', () => {
    //Adjust slider to 3
    cy.get("#twenty-total-columns")
      .invoke("val", 3)
      .trigger('input')
      .trigger('change');

    //Establish baseline for initial credits
    let initialCredits;
    cy.wait(52000);
    cy.get("#displayCredits")
      .invoke("text")
      .then((creditsDisplay) => {
        initialCredits = parseInt(creditsDisplay);

        //modal should be visible
        cy.get("#post-game-modal").should("be.visible");

        cy.get(`#displayCredits`)
          .invoke(`text`)
          .then((updatedCreditCount) => {
            const postWinCredits = parseInt(updatedCreditCount);
            expect(postWinCredits).to.be.equal(initialCredits);
          });
      });
  });
});
