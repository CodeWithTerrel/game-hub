import jsConfetti from 'https://cdn.jsdelivr.net/npm/js-confetti@0.12.0/+esm';
import {router} from '../main.js';
import {userId} from './user-controller.js';
import {updateStats} from './stats-controller.js';
import {awardCredits} from './CreditSystem.js';
import {loadQuestionModal} from "./question-util.js";
import {playSound} from "./audio-util.js";

/**
 * @typedef {object} Game
 * @property {GameID} gameId
 * @property {number} score
 * @property {Card[]} [deck]
 * @property {number} duration
 * @property {number} startTime
 * @property {number} endTime
 * @property {number} [timerInterval]
 */

/**
 * Adds a router hook to end the game when leaving the page.
 * @param {Game} game
 * @param {string} route
 */
export function addLeaveGameHook(game, route) {
  const removeHook = router.addLeaveHook(route, done => {
    endGame(game);
    removeHook();
    done();
  });
}

/**
 * Clears the timer interval and locks all cards.
 * Called when the game is over or abandoned.
 * @param {Game} game
 */
export function endGame(game) {
  game.endTime = Date.now();
  clearInterval(game.timerInterval);
  if ('deck' in game) {
    for (const card of game.deck) {
      card.locked = true;
    }
  }
}

/**
 * Ends the game, updates stats, and awards credits.
 * @param {Game} game
 * @param {boolean} win
 * @param {number} [credits]
 */
export async function gameFinished(game, win, credits) {
  endGame(game);
  const id = userId;

  if (win) {
    //display bonus question modal
    loadQuestionModal();
  }

  // Apparently requesting multiple updates simultaneously causes issues with the JSON server,
  // so we need to wait for the first one to finish before making another request.
  await updateStats(game.gameId, win, game.endTime - game.startTime, game.score);

  if (win) {
    //award user session credits
    await awardCredits(id, credits);
  }
}

/**
 * Starts the timer for the game.
 * @param {Game} game
 */
export function startTimer(game) {
  game.startTime = Date.now();

  game.timerInterval = setInterval(() => {
    let timeElapsed = (Date.now() - game.startTime) / 1000;
    let timeRemaining = game.duration - timeElapsed;

    updateScores({timeRemaining});

    //if time hits 0, end game and update the text
    if (timeRemaining <= 0) {
      gameFinished(game, false);
      //display loss screen
      postGameScreen(false, "Time's up! Better luck next time.");
    }
  }, 100);
}

/**
 * function to update the scores in the span elements if parameter passed in matches a specific property
 * @param {Record<string, string|number>} newValues
 */
export function updateScores(newValues) {
  if ('gameDuration' in newValues) {
    // set up range for time meter
    /** @type {HTMLMeterElement} */
    const meter = document.getElementById("time-remaining-meter");
    meter.low = Math.min(newValues.gameDuration * 0.25, 10);
    meter.high = newValues.gameDuration * 0.5;
    meter.max = newValues.gameDuration;
    meter.optimum = newValues.gameDuration - 1;
    delete newValues.gameDuration;
  }
  if ('timeRemaining' in newValues) {
    const time = Math.max(newValues.timeRemaining, 0);
    document.getElementById('time-remaining-meter').value = time;
    newValues.timeRemaining = Math.floor(time);
  }
  for (const stat in newValues) {
    document.querySelector(`#scoring-summary [data-stat="${stat}"]`).textContent = newValues[stat];
  }
}

/**
 * Displays a win/loss modal that contains a reset game button,
 * with confetti when the player wins.
 * @param {boolean} win
 * @param {string} [message]
 */
export function postGameScreen(win, message) {
  // Display modal
  const modalElement = document.getElementById('post-game-modal');
  if (message) {
    modalElement.querySelector('.modal-body').textContent = message;
  }
  new bootstrap.Modal(modalElement).show();

  if (win) {
    // Confetti effect
    const confetti = new jsConfetti();
    confetti.addConfetti();
    setTimeout(() => confetti.destroyCanvas(), 5000);
    // put the confetti in front of the modal
    confetti.canvas.style.zIndex = getComputedStyle(modalElement).zIndex;
  } else {
    // document.getElementById('loss-image').src = "https://example.com/sad-face.png";
    // document.getElementById('loss-image').alt = "Sad face";
  }
  // play win/loss sound effect
  playSound(win ? 'party-blower' : 'game-over');
}
