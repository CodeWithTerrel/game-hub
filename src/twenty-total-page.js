/*
 Filename:    twenty-total-page.js
 Student:     Josh Abell-Smith (abellsmith2025)
 Student:     Sean Fortosky (fortosky9360)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-20
 Purpose:     Twenty Total Page Component
              Acts like a "Page" and can be used in the router in main.js
*/

import {updateNavBar} from './components/navbar.js';
import './utilities/random.js';
import Card from './components/card.js';
import {addLeaveGameHook} from './utilities/game-util.js';
import {endGame, gameFinished, startTimer, updateScores, postGameScreen} from './utilities/game-util.js';
import {playSound} from './utilities/audio-util.js';

import '/public/css/twenty-total.css';
import renderQuestionPopup from "./utilities/question-util.js";

/**
 * Render function to inject content into an HTML element
 * @param {HTMLElement} element - HTML element target container
 * @param {*} params - optional values, objects, or functions needed to render on the page
 */
export default function renderTwentyTotalPage(
    element = document.createElement('div'), /*default - new div element*/
    params = { title: 'Twenty Total' } /*default*/
) {
  updateNavBar({title: params.title, showBackButton: true});
  // set the content of the element
  element.innerHTML = `
    <style>
    #twenty-total .playing-card {
      margin-bottom: -1.2em;
      transition: margin-bottom 400ms;
    }
    #twenty-total .playing-card:not(.face-up), #discard .playing-card {
      margin-bottom: -1.397em;
    }
    </style>
    <div id="twenty-total" class="container mt-4">
      <div class="row flex-row-reverse justify-content-center">
        <div class="col">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Game Settings:</h5>
              <label>Columns: <input id="twenty-total-columns" type="range" min="3" max="10" value="5" /> 5</label><br>
              <button id="new-game-button" class="btn btn-primary mt-2">New Game</button>
            </div>
          </div>
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Scoring Summary:</h5>
              <ul id="scoring-summary" class="list-group list-group-flush">
                <li class="list-group-item"><strong>Cards remaining:</strong> <span data-stat="cardsRemaining">0</span></li>
                <li class="list-group-item"><strong>Cards played:</strong> <span data-stat="cardsPlayed">0</span></li>
                <li class="list-group-item"><strong>Cards discarded:</strong> <span data-stat="cardsDiscarded">0</span></li>
                <li class="list-group-item"><strong>Points scored:</strong> <span data-stat="points">0</span></li>
                <li class="list-group-item"><strong>Time remaining:</strong> <span data-stat="timeRemaining">0</span> seconds<br>
                    <meter id="time-remaining-meter" min="0" value="0"></meter></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="col container card-game-area">
          <div class="row">
            <div id="draw" class="col"></div>
            <div id="current" class="col"></div>
            <div class="col empty"></div>
            <div class="col empty"></div>
            <div id="discard" class="col"></div>
          </div>
        </div>
      </div>
    </div>
    <div id="post-game-modal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Game Over</h5>
          </div>
          <div class="modal-body">🎉 You Win! All columns complete!</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            <button id="play-again-button" type="button" class="btn btn-primary" data-bs-dismiss="modal">Play Again</button>
          </div>
        </div>
      </div>
    </div>
  `;

  element.appendChild(renderQuestionPopup());

  const columns = $('#twenty-total-columns');
  columns.on('input', function () {
    this.nextSibling.textContent = ' ' + this.value;
  });
  columns.on('change', () => {
    if (gameData.cardPiles.every(p => p.length===1)) startGame();
  });

  $('#new-game-button, #play-again-button').on('click', startGame);

  for (const cell of element.querySelectorAll('.card-game-area .col:not(.empty)')) {
    cell.innerHTML = '<img src="/images/cards/0.svg" class="playing-card locked position-absolute" />';
  }

  $('#discard').on('click', () => {
    // don't move card if game has ended
    if (gameData.endTime > gameData.startTime) {
      return;
    }
    if (gameData.currentCard) {
      discard(gameData.currentCard);
      nextCard();
    }
  });

  startGame();

  addLeaveGameHook(gameData, '/twenty-total');

  //return the element in case it is needed for further logic
  return element;
};

const gameData = {
  gameId: 'twenty',
  /** @type {Card[]} */
  deck: [],
  /** @type {Card[]} */
  draw: [],
  /** @type {Card[]} */
  discard: [],
  /** @type {?Card} */
  currentCard: null,
  /** @type {Card[][]} */
  cardPiles: [],

  /** @type {HTMLElement[]} */
  columns: [],

  cardsPlayed: 0,
  cardsDiscarded: 0,
  score: 0,
  duration: 90,
  startTime: 0,
  endTime: 0,
}


function startGame() {
  // end the current game, if there is one
  endGame(gameData);

  for (const card of gameData.deck) card.element.remove();
  gameData.deck = createDeck();
  // make a copy for the draw pile
  gameData.draw = [...gameData.deck].shuffle();
  gameData.cardPiles = [];
  gameData.discard = [];
  gameData.currentCard = null;

  gameData.columns = [];
  $('#twenty-total .card-game-area .row:not(:first-child)').remove();

  // TODO: should the initial cards be included in cardsPlayed?
  gameData.cardsPlayed = 0;
  gameData.cardsDiscarded = 0;
  gameData.score = 0;

  const columnCount = document.getElementById('twenty-total-columns').valueAsNumber;
  gameData.duration = columnCount * 18;

  for (let i = 0; i < columnCount; i++) {
    createColumn();
  }

  const drawCol = document.getElementById('draw');

  // add cards to draw column
  for (const card of gameData.draw) {
    drawCol.append(card.element);
  }

  // deal card to each column
  for (let i = 0; i < columnCount; i++) {
    const card = gameData.draw.pop();
    card.faceUp = true;
    moveToPile(card, i);
  }

  updateScores({
    gameDuration: gameData.duration,
    cardsRemaining: gameData.draw.length,
    cardsPlayed: gameData.cardsPlayed,
    cardsDiscarded: gameData.cardsDiscarded,
    points: gameData.score,
    timeRemaining: gameData.duration,
  });

  playSound('shuffle');

  setTimeout(() => {
    if (!gameData.currentCard) {
      nextCard();
      startTimer(gameData);
    }
  }, 500);
}

/**
 * Draws the next card for the player from the draw pile.
 * Reshuffles the discard pile if the draw pile is empty.
 */
function nextCard() {
  // TODO: game over when there are no more possible moves?
  // if draw pile is empty...
  if (!gameData.draw.length) {
    // if discard pile is also empty, game over
    if (!gameData.discard.length) {
      // game over
      gameFinished(game, false);
      //display loss screen
      postGameScreen(false, "Time's up! Better luck next time.");
      return;
    }
    // reshuffle discard pile
    gameData.draw = gameData.discard.shuffle();
    gameData.discard = [];

    const drawCol = document.getElementById('draw');
    for (const card of gameData.draw) {
      card.faceUp = false;
      card.appendTo(drawCol);
    }
    playSound('shuffle');
  }
  // draw the next card
  gameData.currentCard = gameData.draw.pop();
  updateScores({cardsRemaining: gameData.draw.length});
  // TODO: draggable cards?
  gameData.currentCard.appendTo(document.getElementById('current'));
  gameData.currentCard.faceUp = true;

  playSound('deal');
}

/**
 * Creates and adds a column for cards.
 */
function createColumn(){
  /** @type {JQuery<HTMLElement>} */
  let lastRow = $('#twenty-total .card-game-area .row:last-child');

  //If last row has 5 elements
  if (lastRow.children().length >= 5) {
    //Create new row
    let newRow = $('<div class="row"></div>');
    lastRow.after(newRow);
    lastRow = newRow;
  }

  let newCol = $('<div class="col"><img src="/images/cards/0.svg" class="playing-card locked position-absolute" /></div>');
  lastRow.append(newCol);

  //Add empty array
  gameData.cardPiles.push([]);
  gameData.columns.push(newCol.get(0));

  //Add event listener
  const columnIndex = gameData.cardPiles.length - 1;
  newCol.on('click', () => {
    // don't move card if game has ended
    if (gameData.endTime > gameData.startTime) {
      return;
    }
    moveToPile(gameData.currentCard, columnIndex)
  });

  return newCol.get(0);
}

/**
 * Adds a card to a pile if it can be added.
 * Called when the user attempts to move a card to a pile.
 * @param {Card} card
 * @param {number} index
 * @returns {boolean} `true` if the card was added to the pile
 */
function moveToPile(card, index) {
  const cardPile = gameData.cardPiles[index];

  if (!allowCard(card, cardPile)) {
    card.element.classList.add('incorrect');
    setTimeout(() => {
      card.element.classList.remove('incorrect');
    }, 500);
    return false;
  }
  card.locked = false;

  if (cardPile.length) {
    // lock top card
    cardPile.at(-1).locked = true;
  }
  cardPile.push(card);
  card.appendTo(gameData.columns[index]);
  gameData.cardsPlayed++;
  updateScores({cardsPlayed: gameData.cardsPlayed});

  if (countTotal(cardPile) >= 20) {
    // turn pile over
    finishPile(cardPile);
    // win if all piles are complete
    if (gameData.cardPiles.every(pile => countTotal(pile) >= 20)) {
      gameFinished(gameData, true, gameData.cardPiles.length * 4);
      setTimeout(() => {
        postGameScreen(true, "🎉 You Win! All columns complete!");
      }, 1000);
      // don't deal the next card
      gameData.currentCard = null;
      return true;
    }
  }
  // draw the next card if the player moved this card and the game is not over
  if (card === gameData.currentCard) {
    nextCard();
  }
  return true;
}

/**
 * Moves the given card to the discard pile.
 * @param {Card} card
 */
function discard(card){
  card.locked = true;
  gameData.discard.push(card);
  card.appendTo(document.getElementById('discard'));
  gameData.cardsDiscarded++;
  updateScores({cardsDiscarded: gameData.cardsDiscarded});
}

/**
 * Determines card value based on rank.
 * @param {Card} card
 * @returns {number}
 */
function cardValue(card){
  return card.rank >= 10 ? 10 : card.rank;
}

/**
 * Counts the total value of an array of cards.
 * Card value determined by rank.
 * @param {Card[]} cardPile
 * @returns {number}
 */
function countTotal(cardPile){
  let nTotal = 0;

  for(const card of cardPile) {
    nTotal += cardValue(card);
  }
  return nTotal;
}

/**
 * Allows card to be placed in a pile if it will not
 * because the pile's total value to exceed 20.
 * @param {Card} card
 * @param {Card[]} cardPile
 * @returns {boolean}
 */
function allowCard(card, cardPile){
  return cardValue(card) + countTotal(cardPile) <= 20;
}

/**
 * Marks a column as complete.
 * @param {Card[]} cardPile
 */
function finishPile(cardPile) {
  for (const card of cardPile) {
    card.locked = true;
    card.element.classList.add('correct');
  }
  setTimeout(() => {
    for (const card of cardPile) {
      card.element.classList.remove('correct');
      card.faceUp = false;
    }
  }, 600);

  // update score
  gameData.score += 20;
  updateScores({points: gameData.score});

  setTimeout(() => {
    $(cardPile.at(-1).element).after('<span>20</span>');
  }, 1000);
}

/**
 * Creates a deck of 52 unique cards.
 * @returns {Card[]}
 */
function createDeck(){
  const deck = [];

  for(let rank = 1; rank < Card.RANKS.length; rank++){
    for(let suit = 0; suit < Card.SUITS.length; suit++){
      const card = new Card(rank, Card.SUITS.charAt(suit));
      card.locked = true;
      deck.push(card);
    }
  }
  return deck;
}
