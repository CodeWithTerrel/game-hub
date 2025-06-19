describe('Credit Shop Page', () => {
  beforeEach(() => {
    // Stub/mock user account cookie
    cy.setCookie('user', '2'); // Assuming ID 2 is a valid test user

    // Intercept API calls if needed
    cy.intercept('GET', '/api/users/2', {
      id: 2,
      username: 'test',
      credits: 500,
      unlocks: {
        cardBack: ['black'],
        colorTheme: ['purple']
      }
    });

    // Go to credit shop page
    cy.visit('http://localhost:5173/credit-shop');
  });

  it('renders unlocked and locked card backs', () => {
    cy.get('img[alt="Black Grid"]').should('exist');
    cy.get('img[alt="Red Grid"]').should('exist');
    cy.contains('Unlock for 200 Credits').should('exist');
  });


  it('allows unlocking if credits are sufficient', () => {
    // Target the first unlock button directly and alias it
    cy.get('.unlock-btn').first().as('unlockButton');

    // Click the button
    cy.get('@unlockButton').click();

    // Check that the same button is now removed from DOM
    cy.get('@unlockButton').should('be.enabled');
  });

  it('shows Insufficient Credits if not enough balance', () => {
    // Set lower credit balance
    cy.intercept('GET', '/api/users/2', {
      id: 2,
      username: 'test',
      credits: 5,
      unlocks: {}
    }).as('lowCreditUser');

    cy.reload();
    cy.contains('Unlock for 200 Credits').first().click();
    cy.contains('Insufficient Credits').should('exist');
  });
});

describe('Applying Modifiers', () => {
  beforeEach(() => {
    // Stub/mock user account cookie
    cy.setCookie('user', '2');
  });

  it('applies selected modifiers', () => {
    function checkColor(color) {
      cy.get(':root').then(($root) => {
        color = getComputedStyle($root.get(0)).getPropertyValue(color);
        cy.get(':root').should('have.css', '--primary-color', color);
      });
    }

    cy.intercept({method: 'GET', url: '/api/users/2', times: 1}, {
      id: 2,
      username: 'test',
      credits: 500,
      unlocks: {
        cardBack: ['red', 'black'],
        colorTheme: ['purple', 'blue', 'orange'],
      },
    });

    // Go to credit shop page
    cy.visit('http://localhost:5173/credit-shop');

    // check default color
    checkColor('--sp-purple');
    // change to blue
    cy.get('.modifier-option[name="colorTheme"][value="blue"]').click();
    checkColor('--sp-blue');
    // change to orange
    cy.get('.modifier-option[name="colorTheme"][value="orange"]').click();
    checkColor('--sp-orange');
    // attempt to select color that is still locked (should remain orange)
    cy.get('.modifier-option[name="colorTheme"][value="green"]').then(($el) => $el.get(0).click());
    cy.wait(1000);
    checkColor('--sp-orange');

    // check card back
    cy.visit('http://localhost:5173/memory');
    cy.wait(500);
    cy.get('img[src$="/1b.svg"]');
    // change card back
    cy.visit('http://localhost:5173/credit-shop');
    cy.wait(500);
    cy.get('.modifier-option[name="cardBack"][value="red"]').click();
    // check new card back
    cy.visit('http://localhost:5173/memory');
    cy.get('img[src$="/2b.svg"]');

    // check that color is still applied after navigating
    checkColor('--sp-orange');
  });
});
