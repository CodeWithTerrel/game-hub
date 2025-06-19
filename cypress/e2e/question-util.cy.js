const clickAllPiles = () => {
  //Click All Piles
  cy.get('.card-game-area > :nth-child(2) > * > :nth-child(2)').click({multiple: true, force: true});
  //Click Discard Pile
  cy.get('#discard').click({multiple: true, force: true});
}

const playTurn = () => {
  clickAllPiles();
  cy.get('.card-game-area > :nth-child(2)').then(async ($row)=> {
    let allTwenty = true;
    $row.children().each((i, col) => {
      allTwenty &&= col.textContent.includes('20');
    })
    console.log($row);
    if (allTwenty) {
      cy.get('#questionModal').should('be.visible');
      return;
    }
    playTurn();
  });
}

const loginAsTest = () => {
  cy.clearLocalStorage();
  cy.clearCookies();
  cy.visit('http://localhost:5173/login');
  cy.get('#username').type("test");
  cy.get('#password').type('1234');
  cy.get('#login-btn').click();
  cy.url().should('include', '/hub');
};

describe('Skill-Testing Question', () => {
  it('has a hidden question modal by default', () => {
    cy.visit("http://localhost:5173/twenty-total");
    cy.get('#questionModal').should('not.be.visible');
  })

  it('shows the modal after a win', () => {
    cy.visit("http://localhost:5173/twenty-total");
    cy.get("#twenty-total-columns")
      //Starting a 3 column game
      .invoke("val", 3)
      .trigger('input')
      .trigger('change');

    Cypress.on('uncaught:exception', (err, runnable) => {
      // returning false here prevents Cypress from
      // failing the test when not logged in
      return false
    })

    //Play cards until win
    playTurn();
  })

  it('if user is logged in and answers correctly, displays ' +
    'a success message and awards credits', () => {
    loginAsTest();
    cy.visit("http://localhost:5173/twenty-total");
    cy.get("#twenty-total-columns")
      //Starting a 3 column game
      .invoke("val", 3)
      .trigger('input')
      .trigger('change');

    playTurn();

    // Check that the input works
    cy.get('#questionDisplay')
      .should('not.be.empty')
      .invoke('text')
      .then((questionText) => {
        const parts = questionText.split('-');
        const num1 = parseInt(parts[0].trim());
        const num2 = parseInt(parts[1].split('=')[0].trim());
        const answer = (num1 - num2).toString();
        cy.get('#response')
          .type(answer)
          .should('have.value', answer);
      });

    // Waiting to submit until post-game credits are awarded
    cy.wait(5000);

    // Determining post-game credit total
    let postGameCreditTotal;
    cy.get("#displayCredits")
      .invoke("text")
      .then((creditsDisplay) => {
        postGameCreditTotal = parseInt(creditsDisplay);
      });

    // Submit answer
    cy.get('#btnSubmit').click();

    // Check that the correct answer check message was displayed
    cy.get('#answerCheck')
      .should('include.text', 'Correct')

    // Check that credits were awarded
    cy.wait(5000).then(() => {
      cy.get(`#displayCredits`)
        .invoke(`text`)
        .then((updatedCreditCount) => {
          const postQuestionCredits = parseInt(updatedCreditCount);
          expect(postQuestionCredits).to.be.greaterThan(postGameCreditTotal);
        });
    });

  })

  it('if user is logged in and answers incorrectly, displays ' +
    'a failure message and does not award credits', () => {
    loginAsTest();
    cy.visit("http://localhost:5173/twenty-total");
    cy.get("#twenty-total-columns")
      //Starting a 3 column game
      .invoke("val", 3)
      .trigger('input')
      .trigger('change');

    playTurn();

    // Check that the input works
    cy.get('#questionDisplay')
      .should('not.be.empty')
      .invoke('text')
      .then((questionText) => {
        const parts = questionText.split('-');
        const num1 = parseInt(parts[0].trim());
        const num2 = parseInt(parts[1].split('=')[0].trim());
        const answer = (num1 - num2).toString();
        const wrongAnswer = (num1 + num2).toString();
        cy.get('#response')
          .type(wrongAnswer)
          .should('not.have.value', answer);
      });

    // Waiting to submit until post-game credits are awarded
    cy.wait(5000);

    // Determining post-game credit total
    let postGameCreditTotal;
    cy.get("#displayCredits")
      .invoke("text")
      .then((creditsDisplay) => {
        postGameCreditTotal = parseInt(creditsDisplay);
      });

    // Submit answer
    cy.get('#btnSubmit').click();

    // Check that the correct answer check message was displayed
    cy.get('#answerCheck')
      .should('include.text', 'Incorrect')

    // Check that credits were awarded
    cy.wait(5000).then(() => {
      cy.get(`#displayCredits`)
        .invoke(`text`)
        .then((updatedCreditCount) => {
          const postQuestionCredits = parseInt(updatedCreditCount);
          expect(postQuestionCredits).to.be.equal(postGameCreditTotal);
        });
    });
  })

  it('if user is not logged in and answers correctly, displays ' +
    'a success message', () => {
    cy.visit("http://localhost:5173/twenty-total");
    cy.get("#twenty-total-columns")
      //Starting a 3 column game
      .invoke("val", 3)
      .trigger('input')
      .trigger('change');

    playTurn();

    // Check that the input works
    cy.get('#questionDisplay')
      .should('not.be.empty')
      .invoke('text')
      .then((questionText) => {
        const parts = questionText.split('-');
        const num1 = parseInt(parts[0].trim());
        const num2 = parseInt(parts[1].split('=')[0].trim());
        const answer = (num1 - num2).toString();
        cy.get('#response')
          .type(answer)
          .should('have.value', answer);
      });

    // Submit answer
    cy.get('#btnSubmit').click();

    // Check that the correct answer check message was displayed
    cy.get('#answerCheck')
      .should('include.text', 'Correct')

    Cypress.on('uncaught:exception', (err, runnable) => {
      // returning false here prevents Cypress from
      // failing the test when not logged in
      return false;
    })
  })

  it('if user is not logged in and answers incorrectly, displays ' +
    'a failure message', () => {
    cy.visit("http://localhost:5173/twenty-total");
    cy.get("#twenty-total-columns")
      //Starting a 3 column game
      .invoke("val", 3)
      .trigger('input')
      .trigger('change');

    playTurn();

    // Check that the input works
    cy.get('#questionDisplay')
      .should('not.be.empty')
      .invoke('text')
      .then((questionText) => {
        const parts = questionText.split('-');
        const num1 = parseInt(parts[0].trim());
        const num2 = parseInt(parts[1].split('=')[0].trim());
        const answer = (num1 - num2).toString();
        const wrongAnswer = (num1 + num2).toString();
        cy.get('#response')
          .type(wrongAnswer)
          .should('not.have.value', answer);
      });

    // Submit answer
    cy.get('#btnSubmit').click();

    // Check that the correct answer check message was displayed
    cy.get('#answerCheck')
      .should('include.text', 'Incorrect')

    Cypress.on('uncaught:exception', (err, runnable) => {
      // returning false here prevents Cypress from
      // failing the test when not logged in
      return false
    })
  })

  it('keeps the modal hidden after a loss', () => {
    cy.visit("http://localhost:5173/twenty-total");
    cy.get("#twenty-total-columns")
      //Starting a 3 column game
      .invoke('val', 3)
      .trigger('input')
      .trigger('change');
    cy.wait(60000);
    cy.get('#questionModal').should('not.be.visible');
  })
})
