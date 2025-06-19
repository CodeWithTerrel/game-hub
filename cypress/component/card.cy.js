/**
 * card.js Component Tests
 */
import Card from "/src/components/card.js";

describe('playing card component tests', () => {
  it('initializes a card element', () => {
    const card = new Card(1, 0);
    //render the playing card by itself in the component view
    cy.mount(() => card.element);

    //find the card and ensure the two images exist
    cy.get('.playing-card').should('exist');
    cy.get('.playing-card > img.card-face').should('exist');
    cy.get('.playing-card > img.card-back').should('exist');
  })

  it('creates cards with the proper images for different ranks and suits', () => {
    for (const [rank, suit, face] of [
      [1, 0, 'as'],
      [2, 1, '2h'],
      [6, 3, '6c'],
      [10, 2, 'td'],
      [13, 1, 'kh'],
      [3, , '3s'], // deliberately omitting the suit
      [5, 'd', '5d'],
      ['j', 's', 'js'],
      ['q', 3, 'qc'],
      ['8', 1, '8h'],
    ]) {
      const card = new Card(rank, suit);
      //check the src attributes of the images
      expect(card.element.querySelector('img.card-back')).to.have.attr('src', '/images/cards/1b.svg');
      expect(card.element.querySelector('img.card-face')).to.have.attr('src', `/images/cards/${face}.svg`);
    }
  })

  it('locks and unlocks playing card', async () => {
    const card = new Card(1, 0);
    //render the playing card by itself in the component view
    await cy.mount(() => card.element);

    // start not locked
    expect(card.locked).to.be.false;
    expect(card.element).to.not.have.class('locked');

    // lock
    card.locked = true;
    expect(card.element).to.have.class('locked');
    // unlock
    card.locked = false;
    expect(card.element).to.not.have.class('locked');
  })

  it('flips playing card', async () => {
    const card = new Card(1, 0);
    //render the playing card by itself in the component view
    await cy.mount(() => card.element);

    // start face down
    expect(card.faceUp).to.be.false;
    expect(card.element).to.not.have.class('face-up');

    // flip
    card.flip();
    expect(card.faceUp).to.be.true;
    expect(card.element).to.have.class('face-up');
    // flip back
    card.flip();
    expect(card.faceUp).to.be.false;
    expect(card.element).to.not.have.class('face-up');
    // no change
    card.faceUp = false;
    expect(card.element).to.not.have.class('face-up');
    // flip face up
    card.faceUp = true;
    expect(card.element).to.have.class('face-up');
    // flip face down
    card.faceUp = false;
    expect(card.element).to.not.have.class('face-up');
    // flip again
    card.flip();
    expect(card.faceUp).to.be.true;
    expect(card.element).to.have.class('face-up');
  })
})
