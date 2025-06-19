"use strict";

/*
TODO:
  figure out why back button in nav bar has to be clicked twice to go back to previous page
 */

import {getStat,setNewStats, deleteStats} from "./utilities/stats-controller.js";
import {account,userId} from "./utilities/user-controller.js";
import {updateNavBar} from "./components/navbar.js";

export default function renderStatsPage(
    element = document.createElement('div'),
    params = { title: `Statistics`}
) {
  updateNavBar({title: params.title, showBackButton: true});
  // set the content of the element
  element.innerHTML = `
        <h1 class="mb-4" style="text-align: center" id="overview">Overview For </h1>
        <div class="row mb-4" style="place-content: center" >
            <div class="col-md-5">
                <div class="card" id="twenty-card" style="cursor: pointer; text-align: center" >
                    <h3>Twenty Total</h3>
                    <div class="card-body" style="font-size: 150%">
                        <p id="twenty-top-score">Best Score: </p>
                    </div>
                </div>
            </div>
            <div class="col-md-5">
                <div class="card" id="memory-card" style="cursor: pointer; text-align: center" >
                    <h3>Memory Match</h3>
                    <div class="card-body" style="font-size: 150%">
                        <p id="memory-top-score">Best Score: </p>
                    </div>
                </div>
            </div>
        </div>



        <div class="mb-4">
        <h3 style="font-weight: bold; text-align: center" id="scoreboard-title">Select one of the games above to see your scoreboard!</h3>
        </div>

        <div id="nukeAnimation" class="nuke-container hidden">
            <div class="nuke-blast"></div>
            <p class="nuke-text">Statistics Reset 💥</p>
        </div>

        <div class="card mb-4" id="scoreboard" hidden="hidden">
            <div class="card-body">
                <table class="table table-striped mt-3" id="score-table">
                    <thead>
                        <tr id="score-table-header">
                        </tr>
                    </thead>
                    <tbody id="score-table-body"></tbody>
                </table>
            </div>
        </div>

        <div class="text-center">
            <button type="button" class="btn btn-primary btn-lg" id="button-reset" hidden="hidden">Reset Statistics</button>
        </div>


           <div id="modal-reset-stats" class="modal fade show" tabindex="-1" role="dialog" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Reset Your Statistics</h5>
                    </div>
                    <div class="modal-body">Are you sure you want to reset your statistics for both games?<br>This can not be undone</div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">No</button>
                        <button id="button-delete-stats" type="button" class="btn btn-danger" data-bs-dismiss="modal">Yes</button>
                    </div>
                </div>
            </div>
        </div>



  `;

  updateBestScores();

  statsVariables.memoryCard = document.getElementById('memory-card');
  statsVariables.twentyCard = document.getElementById('twenty-card');
  statsVariables.scoreboardTitle = document.getElementById('scoreboard-title');
  statsVariables.scoreTable = document.getElementById('score-table');
  statsVariables.scoreTableHeader = document.getElementById('score-table-header');
  statsVariables.scoreTableBody = document.getElementById('score-table-body');
  statsVariables.btnReset = document.getElementById('button-reset');
  statsVariables.modalReset = document.getElementById('modal-reset-stats');
  statsVariables.btnDeleteStatistics = document.getElementById('button-delete-stats');

  account.then(account => resetStats(account));



  statsVariables.memoryCard.addEventListener('click', () => {
    document.getElementById('scoreboard').hidden = false;
    changeColors(statsVariables.memoryCard, statsVariables.twentyCard);
    statsVariables.scoreboardTitle.textContent = 'Statistics for Memory Match';
    createTable('memory')
  });

  statsVariables.twentyCard.addEventListener('click', () => {
    document.getElementById('scoreboard').hidden = false;
    changeColors(statsVariables.twentyCard, statsVariables.memoryCard);
    statsVariables.scoreboardTitle.textContent = 'Statistics for Twenty Total';
    createTable('twenty');
  });

  // when user goes to stats page, by default, no card will be selected to color in or to show stats
  resetCardStyles();

  //return the element in case it is needed for further logic
  return element;
}

// global variables that will be used in functions
const statsVariables = {
  memoryCard: null,
  twentyCard: null,
  scoreboardTitle: null,
  scoreTable: null,
  scoreTableBody: null,
  scoreTableHeader: null,
  btnReset: null,
  modalReset: null,
  btnDeleteStatistics: null,
}

/**
 * function to reset the card styles when page is refreshed or user enters the page
 */
function resetCardStyles() {
    statsVariables.memoryCard.style.backgroundColor = '';
    statsVariables.memoryCard.color = '';

    statsVariables.twentyCard.style.backgroundColor = '';
    statsVariables.twentyCard.style.color = '';
}

/**
 * changes the background color and text color of the card when the user selects it
 * @param card1
 * @param card2
 */
function changeColors(card1, card2) {
    resetCardStyles();
    card1.style.backgroundColor = '#A258BCFF';
    card1.style.color = '#020202';

    card2.style.color = '#b8b3b3';
}

/**
 * function to update the best scores for the user when the page is refreshed or user enters the page
 * @returns {Promise<void>}
 */
async function updateBestScores()
{
  let memoryTopScore = (await getStat('memory', userId)).highScore;
  let twentyTopScore = (await getStat('twenty', userId)).highScore;

  document.getElementById("memory-top-score").innerHTML += memoryTopScore;
  document.getElementById("twenty-top-score").innerHTML += twentyTopScore;
}


/**
 * function to create table with headers and data
 * @param gameCard
 */
function createTable(gameCard)
{
  // clear table when user enters or refreshes the page
  statsVariables.scoreTableHeader.innerHTML = "";
  statsVariables.scoreTableBody.innerHTML = "";

  const headers = ['Date', 'Match Result', 'Score','Time (seconds)'];
  headers.forEach(header => {
    const th = document.createElement("th");
    th.textContent = header;
    th.style.fontSize = "2em";
    th.style.backgroundColor = '#ead6f6';
    th.style.color = '#9836ca'
    th.style.textAlign = "center";
    statsVariables.scoreTableHeader.appendChild(th);
  });

  if (gameCard === 'memory')
  {
    putDataInTable(gameCard);
  }
  else if (gameCard === 'twenty')
  {
    putDataInTable(gameCard);
  }

  // applies styles to all fetched data in the table body
  statsVariables.scoreTableBody.style.fontSize = "1.5em";
  statsVariables.scoreTableBody.style.textAlign = "center";
}

/**
 * function to fetch previous games data in database to populate table data
 * Populates table if stats exist in database for selected game, else it will output a message in the table
 * @param game
 * @returns {Promise<void>}
 */
async function putDataInTable(game)
{
  const stats = await getStat(game, userId);
  let gameStats = stats.previousGames;



  // checks if user's stats in database exists.
  // if it does, then it will populate the table with the stats
  if (gameStats.length > 0)
  {
    // reverse loop so that newest stats shows first
    gameStats.reverse().forEach(game => {

      //another way of creating the table data
      statsVariables.scoreTableBody.innerHTML += `<tr>
        <td>${new Date(game.date).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        })}</td>
        <td>${game.win ? "Won" : "Lost"}</td>
        <td>${game.score}</td>
        <td>${Math.round(game.time / 1000)}</td
      </tr>`;

    });

    statsVariables.btnReset.hidden = false;


  }

  else
  {
    statsVariables.scoreTableBody.innerHTML =
      `<tr><td colspan="4" style="text-align: center;">No games played yet<br>Play a game of ${game === 'memory' ? 'Memory Match' : 'Twenty Total'} to see your stats here!</td></tr>`;

    statsVariables.btnReset.hidden = true;
  }

}

function resetStats(account)
{
  document.getElementById('overview').innerHTML += `${account.username}`;



  statsVariables.btnReset.addEventListener('click', () => {
    new bootstrap.Modal(statsVariables.modalReset).show();

    statsVariables.btnDeleteStatistics.addEventListener('click', async() => {
      await deleteStats(account.id);
      await setNewStats(account.id);

      // Show animation
      const nuke = document.getElementById("nukeAnimation");
      nuke.classList.remove("hidden");

      // Delay for dramatic effect, then redirect
      setTimeout(() => {
        window.location.href = "/statistics";
      }, 3000); // 3 seconds
    });
  })
}
