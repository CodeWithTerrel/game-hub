/*
 Filename:    home-page.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Game Hub Component
              Acts like a "Page" and can be used in the router in main.js
*/

import {router} from './main.js';
import { awardCredits } from './utilities/CreditSystem.js'; //testing awardCredits
import '/public/css/gamehub.css';
import {getUser} from "./utilities/user-controller.js";


export default function renderGameHub(
  element = document.createElement('div'),
  params = {}
) {
  element.innerHTML = `
    <div id="gameSelect" class="card">
      <div class="card-body">
        <h1 class="card-title text-center mb-4">Game Hub</h1>

        <div id="gameList">
            <div id="twentyTotal">
                <div class="title">Twenty Total</div>
                <img id="twentyfig1" src="/images/cards/qs.svg" alt="queen_spades_t">
                <img id="twentyfig2" src="/images/cards/th.svg" alt="ten_hearts_t">
            </div>
            <div id="memory">
                <div class="title">Memory</div>
                <img id="memoryfig1" src="/images/cards/as.svg" alt="ace_spades_m">
                <img id="memoryfig2" src="/images/cards/2b.svg" alt="back_1">
                <img id="memoryfig3" src="/images/cards/2b.svg" alt="back_2">
                <img id="memoryfig4" src="/images/cards/as.svg" alt="ace_spades2_m">
            </div>
          <!--Code if solitaire implementation is required-->
          <div id="comingSoon">
            <div class="title">Coming Soon!</div>
            <img id="solitairefig1" src="/images/cards/ks.svg" alt="king_spades_s">
            <img id="solitairefig2" src="/images/cards/qd.svg" alt="queen_diamonds_s">
            <img id="solitairefig3" src="/images/cards/js.svg" alt="jack_spades_s">
            <img id="solitairefig4" src="/images/cards/th.svg" alt="ten_hearts_s">
          </div>
          <!--Testing awardCoins using button-->
          <div id="btnAward" class="btn btn-primary" hidden>
            <div>Award 125 Credits</div>
            <div>Credits: <span id="creditDisplay">0</span></div>
          </div>

        </div>
      </div>
    </div>
    `;


  document.getElementById('memory').addEventListener('click', (e) => {
    router.navigate('/memory');
  });

  //change router to appropriate game once available
  document.getElementById('twentyTotal').addEventListener('click', (e) => {
    router.navigate('/twenty-total');
  });

  /*********************************TESTING CreditSystem.js*********************************/
    //TESTING awardCredits: DOM
  let creditDisplay = document.getElementById("creditDisplay");

  //get credit value for initial page render
  fetch("/api/users/1")
    .then(response => response.ok ? response.json() : Promise.reject("Fetch failed"))
    .then(user => { creditDisplay.textContent = user.credits; })
    .catch(error => console.error("Error loading credits:", error));


  //TESTING awardCredits: button handler  (what does async do?)
  document.getElementById("btnAward").addEventListener("click", async () => {
    try {
      //testing for userID 1: award 125 credits
      const user = await awardCredits(1, 125);
      creditDisplay.innerText = user.credits;
      console.log("Updated credit total: " + user.credits);

      //failed to update
    } catch (error) {
      console.error("Failed to award credits:", error);
    }
  });


  return element;
};

