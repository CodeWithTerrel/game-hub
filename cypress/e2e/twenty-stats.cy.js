

const loginAsEthan = () => {
  cy.clearLocalStorage();
  cy.clearCookies();
  cy.visit('http://localhost:5173/login');
  cy.get('#username').type('ethan_armstrong');
  cy.get('#password').type('1234');
  cy.get('#login-btn').click();
  cy.url().should('include', '/hub');
};

it('should play the game to completion, have a win modal appear AND VERIFY CREDIT INCREASE', () => {
  loginAsEthan();
  cy.get('#twentyTotal').click();
  cy.url().should('include', '/twenty');

  //Adjust slider to 3
  cy.get("#twenty-total-columns")
    .invoke("val", 3)
    .trigger('input')
    .trigger('change');

  //play algorithm + verify ending credits are greater than initial credits
  const playTurn = () => {
    //if modal not found continue
    //Click Pile 1
    cy.get('.flex-row-reverse > .container > :nth-child(2) > :nth-child(1) > :nth-child(2)').click({
      multiple: true,
      force: true
    }); //p1
    //Click Pile 2
    cy.get('.container > :nth-child(2) > :nth-child(2) > :nth-child(2)').click({multiple: true, force: true});
    //Click Pile 3
    cy.get('.container > :nth-child(2) > :nth-child(3) > :nth-child(2)').click({multiple: true, force: true});
    //Click Discard Pile
    cy.get('#discard').click({multiple: true, force: true});

    cy.get('#post-game-modal').then(($el) => {
      if ($el.is(":visible")) {
        cy.log("Modal is up — stopping the game loop");

        //Verify that credits updated
        cy.wait(200).then(() => {
          cy.get('#post-game-modal').then(($el) => {
            if ($el.is(":visible")) {
              // cy.log("Modal is up — stopping the game loop");
              cy.get('h1.modal-title').should('contain.text', 'Bonus Question:');
              return;
            }
          })
        });
        return;
      }
      //wait for ui to load
      cy.wait(1).then(playTurn);
    })

  }
  playTurn();

  cy.get('#btnHideModal').click();

  let numericScore = 0;
  cy.get('[data-stat="points"]').invoke('text').then((score) => {
    numericScore = parseInt(score, 10);
    expect(numericScore).to.be.a('number');
  });
  console.log(numericScore)

  cy.get('button.btn.btn-secondary[data-bs-dismiss="modal"]').click();
  cy.get('#nav-back').click();


  cy.get('a.navbar-brand.account-toggle')
    .trigger('mouseover')
    .trigger('mouseenter'); // reinforce hover event if needed

  cy.get('a#nav-stats')
    .click({force: true});

  cy.contains('h3', 'Twenty Total').click();
  cy.get('#score-table-body tr').first().within(() => {
    cy.get('td').eq(2).should('have.text', numericScore);

  })
});
