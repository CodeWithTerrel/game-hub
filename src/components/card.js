/*
 Filename:    card.js
 Student:     Josh Abell-Smith (abellsmith2924)
              Sean Fortosky (fortosky9360)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-20
 Purpose:     Card class
              Helper class that provides an abstraction for dealing with cards in a card game
*/

import '/public/css/playing-card.css';
import {CARD_BACK_OPTION, getActiveModifiers} from "../utilities/modifier-controller.js";

export default class Card {
  static RANKS = '0a23456789tjqk';
  static SUITS = 'shdc';

  element = document.createElement('div');

  /**
   * @param {number|string} rank
   * @param {number|string} suit
   */
  constructor(rank=0, suit=0) {
    if (typeof rank === 'string') rank = Card.RANKS.indexOf(rank);
    if (typeof suit === 'string') suit = Card.SUITS.indexOf(suit);
    this.rank = rank;
    this.suit = suit;

    // class for playing card and boostrap classes for layout
    this.element.className = 'playing-card';
    // boostrap classes for image position/size and suppressing click event
    const bsCard = 'd-inline-block position-absolute pe-none w-100 h-100';

    this.element.innerHTML = `
<img class="card-face ${bsCard}" src="/images/cards/${Card.RANKS.charAt(rank)}${Card.SUITS.charAt(suit)}.svg" alt="face of card" />
<img class="card-back ${bsCard}" src="/images/cards/1b.svg" alt="back of card" />`;
    // apply card back from user modifiers
    getActiveModifiers().then((modifiers) => {
      this.element.querySelector('.card-back').src = `/images/cards/${CARD_BACK_OPTION[modifiers.cardBack]}.svg`;
    })
  }

  /** @type {boolean} */
  get faceUp() {
    return this.element.classList.contains('face-up');
  }
  set faceUp(value) {
    this.element.classList.toggle('face-up', value);
  }

  /** @type {boolean} */
  get locked() {
    return this.element.classList.contains('locked');
  }
  set locked(value) {
    this.element.classList.toggle('locked', value);
  }

  flip() {
    this.element.classList.toggle('face-up');
  }

  bounce(offset=-0.1, duration=300) {
    const animation = this.element.animate(
      { translate: ["0", `0 ${offset}em`] },
      { duration, easing: "ease", fill: "forwards" },
    );
    animation.finished.then(()=>animation.reverse());
    return animation;
  }

  /**
   * Append this card to a new element with an animation.
   * @param {HTMLElement} parent
   */
  appendTo(parent) {
    const offset = $(this.element).offset();
    parent.append(this.element);
    this.animateFrom(offset);
  }

  /**
   * Show an animation to move this card from the given position to its current position.
   * @param {JQuery.Coordinates} offset
   */
  animateFrom(offset) {
    const element = $(this.element);
    const newOffset = element.offset();
    // stop any active animations
    element.stop();

    // set initial position for animation
    element.css({
      'position': 'relative',
      'left': offset.left - newOffset.left,
      'top': offset.top - newOffset.top,
      'z-index': 10,
    });
    // animate to new position, then remove temporary styles
    element.animate({top: 0, left: 0}, 400, 'swing', () => {
      element.css({
        'position': '',
        'left': '',
        'top': '',
        'z-index': '',
      });
    });
  }
}
