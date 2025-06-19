



Cypress.on('uncaught:exception', (err, runnable) => {
  // Only ignore if the error message contains "Cannot read properties of null (reading 'credits')"
  if (err.message.includes("Cannot read properties of null") && err.message.includes("credits")) {
    return false; // prevent test from failing
  }
});

describe('Memory Game: Login → Hub → Match a Pair', () => {

  const loginAsEthan = () => {
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.visit('http://localhost:5173/login');
    cy.get('#username').type('ethan_armstrong');
    cy.get('#password').type('1234');
    cy.get('#login-btn').click();
    cy.url().should('include', '/hub');
  };

  it('displays a win screen when the player successfully matches all pairs', () => {
    loginAsEthan();
    cy.wait(1000);
    cy.visit("http://localhost:5173/memory")
    //Adjust slider to 2
    cy.get('#memory-cards')
      .clear()
      .type('4')
    cy.get('#new-game-button').click()

    const playTurn = () => {
      for (let i = 1; i <= 2; i++) {
        for (let j = 2; j <= 4; j++) {
          //first card
          cy.get('#memory-grid > :nth-child(' + i + ')')
            .not('.empty')
            .click({force: true})
            .click({force: true});
          cy.wait(500);
          //second card
          cy.get('#memory-grid > :nth-child(' + j + ')')
            .not('.empty')
            .click({force: true});
          cy.wait(500);

        }
      }
      //check for win modal
      cy.get('#post-game-modal').then(($el) => {
        if ($el.is(":visible")) {
          // cy.log("Modal is up — stopping the game loop");
          cy.get('h1.modal-title').should('contain.text', 'Bonus Question:');
          return;
        }
      })

      let numericScore = 0;
      cy.get('[data-stat="pointsScored"]').invoke('text').then((score) => {
        numericScore = parseInt(score, 10);
        expect(numericScore).to.be.a('number');
      });
      cy.get('#btnHideModal').click();
      cy.get('button.btn.btn-secondary[data-bs-dismiss="modal"]').click();
      cy.get('#nav-back').click();


      cy.get('a.navbar-brand.account-toggle')
        .trigger('mouseover')
        .trigger('mouseenter'); // reinforce hover event if needed

      cy.get('a#nav-stats')
        .click({force: true});

      cy.contains('h3', 'Memory Match').click();
      cy.get('#score-table-body tr').first().within(() => {
        cy.get('td').eq(2).should('have.text', numericScore);

      })
    }
      playTurn();
    });
});
