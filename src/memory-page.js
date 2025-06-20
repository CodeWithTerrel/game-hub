/*
 Filename:    memory-page.js
 Student:     Moe Khan (khan9548)
 Student:     Josh Abell-Smith (abellsmith2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-22
 Purpose:     Memory Page Component
              Acts like a "Page" and can be used in the router in main.js
*/

import {updateNavBar} from './components/navbar.js';
import './utilities/random.js';
import Card from './components/card.js';
import {addLeaveGameHook} from './utilities/game-util.js';
import {endGame, gameFinished, startTimer, updateScores, postGameScreen} from './utilities/game-util.js';
import {playSound} from './utilities/audio-util.js';

import '/public/css/memory-game.css';
import renderQuestionPopup from "./utilities/question-util.js";


//TODO:
// COMPLETED------- find better way to flip cards smoothly-----------
// 2) COMPLETED - find better way to get random cards (startGame)
// 4) COMPLETED - make winning message and losing message flashy
// 5) COMPLETED - add a button to restart the game

/**
 * Render function to inject content into an HTML element
 * @param {*} element - HTML element target container
 * @param {*} params - optional values, objects, or functions needed to render on the page
 */
export default function renderMemoryPage(
  element = document.createElement('div'), /*default - new div element*/
  params = { title: 'Memory Match' } /*default*/
) {
  updateNavBar({title: params.title, showBackButton: true});

  element.innerHTML = `
    <div id="memory-game" class="container mt-4">
      <div class="row flex-row-reverse justify-content-center">
        <div class="col">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Game Settings:</h5>
              <label>Cards: <input id="memory-cards" type="number" min="4" max="40" step="2" value="12" /></label><br>
              <button id="new-game-button" class="btn btn-primary mt-2">New Game</button>
            </div>
          </div>
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Scoring Summary:</h5>
              <ul id="scoring-summary" class="list-group list-group-flush">
                <li class="list-group-item"><strong>Total Cards:</strong> <span data-stat="totalCards">0</span></li>
                <li class="list-group-item"><strong>Cards Matched:</strong> <span data-stat="cardsMatched">0</span></li>
                <li class="list-group-item"><strong>Points scored:</strong> <span data-stat="pointsScored">0</span></li>
                <li class="list-group-item"><strong>Time remaining:</strong> <span data-stat="timeRemaining">0</span> seconds<br>
                    <meter id="time-remaining-meter" min="0" low="10" value="0"></meter></li>
              </ul>
            </div>
          </div>
        </div>
        <div id="memory-grid" class="col"></div>
      </div>
    </div>
    <div id="post-game-modal" class="modal fade" tabindex="-1" role="dialog" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Game Over</h5>
          </div>
          <div class="modal-body">🎉 You Win! All pairs matched!</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            <button id="play-again-button" type="button" class="btn btn-primary" data-bs-dismiss="modal">Play Again</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // element.appendChild(renderQuestionPopup());

  gameData.grid = document.getElementById('memory-grid');

  const pairs = $('#memory-cards');
  pairs.on('change', () => {
    if (gameData.matched.length === 0) startGame();
  });

  $('#new-game-button, #play-again-button').on('click', startGame);

  startGame();

  addLeaveGameHook(gameData, '/memory');

  return element;
}

const gameData = {
  gameId: 'memory',
  /** @type {HTMLElement} */
  grid: null,
  /** @type {Card[]} */
  deck: [],
  /** @type {Card[]} */
  flipped: [],
  matched: [],
  duration: 0,
  startTime: 0,
  endTime: 0,

  get score() {
    return this.matched.length;
  }
};

/**
 * Starts the game.
 */
function startGame() {
  // end the current game, if there is one
  endGame(gameData);
  gameData.flipped = [];
  gameData.matched = [];

  const totalPairs = Math.trunc((document.getElementById('memory-cards').valueAsNumber || 4) / 2);
  gameData.duration = totalPairs * 4;

  gameData.deck = createDeck(totalPairs).shuffle();

  gameData.grid.replaceChildren();
  // set up each card to display in the grid and to click
  for (const card of gameData.deck) {
    $(card.element).find('img').addClass('shadow');

    card.element.addEventListener('click', function () {
      handleCardClick(card);
    });

    // Add the card to the grid
    gameData.grid.appendChild(card.element);
  }
  // ensure the grid has at least 6 cells to prevent grid size from changing
  while (gameData.grid.children.length < 6) {
    gameData.grid.appendChild($('<div class="playing-card locked"></div>').get(0));
  }

  //update scoring summary
  updateScores({
    gameDuration: gameData.duration,
    timeRemaining: gameData.duration,
    totalCards: gameData.deck.length,
    cardsMatched: gameData.matched.length / 2,
    pointsScored: gameData.score,
  });

  startTimer(gameData);
}

/**
 *
 * @param {number} totalPairs
 * @returns {Card[]}
 */
function createDeck(totalPairs) {
  // TODO: generate a set of cards for the pairs
  let pairs = [];

  for (let rank = 1; rank <= 13; rank++) {
    if (totalPairs > 13) {
      pairs.push([rank, ['s', 'c'].pickRandom()], [rank, ['d', 'h'].pickRandom()]);
    } else {
      pairs.push([rank, ['s', 'h', 'd', 'c'].pickRandom()]);
    }
  }
  pairs = pairs.shuffle().slice(0, totalPairs);

  let deck = [];

  for (const cardInfo of pairs) {
    let rank = cardInfo[0];
    let suit = cardInfo[1];

    deck.push(new Card(rank, suit));
    deck.push(new Card(rank, suit));
  }

  return deck;
}

/**
 * Handles the card click so that it can be used to flip the card.
 * @param {Card} cardBeingClicked
 */
function handleCardClick(cardBeingClicked) {
  //do nothing if card is flipping or locked
  if (cardBeingClicked.locked || gameData.flipped.length === 2) {
    return;
  }

  //flip card that is clicked
  cardBeingClicked.faceUp = true;
  cardBeingClicked.locked = true;
  // add card to flipped array to compare them later
  gameData.flipped.push(cardBeingClicked);

  playSound('flip-faceup');

  //two cards have been flipped
  if (gameData.flipped.length === 2) {
    // Get the first and second card from the flipped array
    const firstCard = gameData.flipped[0];
    const secondCard = gameData.flipped[1];

    //check if the rank and suit of the two cards are the same.
    const cardsMatching = firstCard.rank === secondCard.rank && firstCard.suit === secondCard.suit;

    if (cardsMatching) {
      gameData.matched.push(firstCard, secondCard);
      changeColor(true, firstCard, secondCard);
      updateScores({cardsMatched: gameData.matched.length/2, pointsScored: gameData.score});
      //check if all pairs have been found
      if (gameData.matched.length >= gameData.deck.length) {
        gameFinished(gameData, true, gameData.score);

        let delay = 500;
        //display win screen
        for (let i = 0; i < gameData.matched.length; i += 2)
        {
          const card1 = gameData.matched[i];
          const card2 = gameData.matched[i + 1];

          setTimeout(() =>{
            card1.bounce();
            card2.bounce();
          }, delay);
          delay += 200;
        }

        setTimeout(() => {
          postGameScreen(true, "🎉 You Win! All pairs matched!");
        }, delay + 500);
      }
      // Reset flipped array to store next two cards that are flipped
      gameData.flipped = [];
    } else {
      firstCard.locked = false;
      secondCard.locked = false;
      changeColor(false, firstCard, secondCard);
      setTimeout(function () {
        //flip cards back
        firstCard.faceUp = false;
        secondCard.faceUp = false;
        playSound('flip-facedown');
        // Reset flipped array to store next two cards that are flipped
        gameData.flipped = [];
      }, 600); //change this to make card flip back faster
    }
  }
}

/**
 * Applies outline color to cards if they match or not for a set amount of time
 * @param {boolean} matches
 * @param {Card} card1
 * @param {Card} card2
 */
function changeColor(matches, card1, card2)
{
  const outlineClass = matches ? 'correct' : 'incorrect';

  // did this to add a bit of time after cards are flipped to apply the color
  setTimeout(() => {
    card1.element.classList.add(outlineClass);
    card2.element.classList.add(outlineClass);
  },200);

  setTimeout(() => {
    card1.element.classList.remove(outlineClass);
    card2.element.classList.remove(outlineClass);
  },600);

}
