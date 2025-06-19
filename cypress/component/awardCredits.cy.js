import {awardCredits} from "../../src/utilities/CreditSystem.js";

describe('calling the award credits method and having credit amount be greater than the initial amount', () => {
  beforeEach(() => {
    cy.clearCookies();
  });

  it('should bump credits by 100', () => {
    let startingCredits;

    //fetch starting credits
    cy.request('GET', '/api/users/1')
      .its('body.credits')
      .then(credits => {
        startingCredits = credits;
        cy.log('Starting credits =', credits);
      })
      //call awardCredits
      .then(() => {
        //call and suppress errors?
        return cy.wrap(awardCredits(1, 100))
      })
      // re-fetch & and verify the credits are updated
      .then(() => {
        cy.request('GET', '/api/users/1')
          .its('body.credits')
          .should('be.greaterThan', startingCredits)
          .then(credits => {
            cy.log('Ending credits =', credits);
          });
      });
  });
});



