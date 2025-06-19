"use strict";

import "/public/css/question.css";
import {isSignedIn, userId} from "./user-controller.js";
import {awardCredits} from "./CreditSystem.js";

class Question {

  num1;
  num2;
  answer;

  constructor(greaterNum, lesserNum) {

    this.num1 = greaterNum;
    this.num2 = lesserNum;
    this.answer = greaterNum - lesserNum;
  }
}

export default function renderQuestionPopup() {

  let popup = document.createElement('div');

  popup.classList.add('modal', 'fade');
  popup.id = 'questionModal';

  popup.innerHTML = `

  <div class="modal-dialog modal-dialog-centered modal-md">
    <div class="modal-content">

      <div class="modal-header custom-header">
        <div class="w-100 text-center">
          <h1 class="modal-title">Bonus Question:</h1>
        </div>
        <button id=btnHideModal type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>

      <div class="modal-body text-center">

        <form id="answer" class="m-3 fs-2" action="#">
          <label id="questionDisplay" for="response"></label>
          <input type="text" id="response" name="response" size="1" maxlength="2" class="text-center">
        </form>

        <div class="d-inline-block px-3 py-1 rounded">
          <div class="row justify-content-center">
            <div class="col-4 p-1"><button id="btn7" class="btn btn-outline-primary btn-lg">7</button></div>
            <div class="col-4 p-1"><button id="btn8" class="btn btn-outline-primary btn-lg">8</button></div>
            <div class="col-4 p-1"><button id="btn9" class="btn btn-outline-primary btn-lg">9</button></div>
          </div>

          <div class="row justify-content-center">
            <div class="col-4 p-1"><button id="btn4" class="btn btn-outline-primary btn-lg">4</button></div>
            <div class="col-4 p-1"><button id="btn5" class="btn btn-outline-primary btn-lg">5</button></div>
            <div class="col-4 p-1"><button id="btn6" class="btn btn-outline-primary btn-lg">6</button></div>
          </div>

          <div class="row justify-content-center">
            <div class="col-4 p-1"><button id="btn1" class="btn btn-outline-primary btn-lg">1</button></div>
            <div class="col-4 p-1"><button id="btn2" class="btn btn-outline-primary btn-lg">2</button></div>
            <div class="col-4 p-1"><button id="btn3" class="btn btn-outline-primary btn-lg">3</button></div>
          </div>

          <div class="row justify-content-center">
            <div class="col-4 p-1"><button id="btn0" class="btn btn-outline-primary btn-lg">0</button></div>
            <div class="col-8 p-1"><button id="btnClear" class="btn btn-danger btn-lg" style="width: 100%">Clear</button></div>
          </div>

          <div class="row justify-content-center">
            <div class="col-12 p-1"><button id ="btnSubmit" class="btn btn-primary btn-lg" style="width: 100%">Submit</button></div>
          </div>
        </div>

      </div>

      <div id="answerCheck" class="text-center fs-3 pb-4 d-none"></div>
    </div>
  </div>
  `;

  return popup;
}

/**
 * When called, loads the modal
 */
export function loadQuestionModal() {
  let questionModal = $('#questionModal');
  resetModal();
  new bootstrap.Modal(questionModal).show();
}

/**
 * Resets the modal to original state
 * Replaces modal question with a new one
 * @returns {Question}
 */
function resetModal() {
  resetCheck();
  resetButtons(resetQuestion());
}

/**
 * Resets the answer check
 * Removes text formatting
 * Hides the element
 */
function resetCheck() {
  let answerCheck = $('#answerCheck')
  answerCheck.removeClass('text-success text-danger')
  answerCheck.addClass('d-none');
}

/**
 * Resets the calculator buttons
 * Ensures the calculator's digit buttons are active
 * Re-activates the 'clear' button
 * Ties the 'submit' button to the checkAnswer function (with question)
 * @param question
 */
function resetButtons(question) {
  $('#response').attr('disabled', false);
  $('#btnSubmit').on('click', () => checkAnswer(question));
  $('#btnClear').on('click', () => clearVals());
  for(let i = 0; i <= 9; i++)
    $(`#btn${i}`).on('click', ()=> {
      typeVal(i);
    });
}

/**
 * Function to create a new subtraction question
 * @returns {Question}
 */
function resetQuestion(){
  let questionDisplay = $('#questionDisplay');
  let responseBox = $('#response');
  let num1 = Math.floor(Math.random()*30);
  let num2 = Math.floor(Math.random()*30);

  if (num1 < num2) {
    let temp = num2;
    num2 = num1;
    num1 = temp;
  }

  questionDisplay.html(`${num1} - ${num2} = `)
  responseBox.val("");

  return new Question(num1, num2);
}

/**
 * Function to turn off the calculator's button functionality
 */
function turnOffButtons() {
  $('#response').attr('disabled', true);
  $('#btnSubmit').off('click');
  $('#btnClear').off('click');
  for(let i = 0; i <= 9; i++) {
    $(`#btn${i}`).off('click');
  }

}

/**
 * Function to allow values to be added to the calculator's response textbox
 * @param val
 */
function typeVal(val) {
  document.getElementById("response").value += val;
}

/**
 * Function to clear the calculator's response textbox
 */
function clearVals() {
  document.getElementById("response").value = "";
}

/**
 * Function to compare a question's correct answer vs the
 * contents of the calculator's response box
 * @param question
 * @returns {Promise<void>}
 */
function checkAnswer(question) {
  let response = parseInt(document.getElementById("response").value);
  let answer = question.answer;
  let answerCheck = $('#answerCheck')

  if(response === answer) {
    if(isSignedIn()) {
      awardCredits(userId, 2);
      answerCheck.html("Correct! +2 Credits");
    }
    else
    {
      answerCheck.html("Correct!");
    }

    answerCheck.addClass('text-success');
    answerCheck.removeClass("d-none");
  }

  else {
    answerCheck.addClass('text-danger');
    answerCheck.html(`Incorrect answer.<br>${question.num1} - ${question.num2} = ${question.answer}`);
    answerCheck.removeClass("d-none");
  }

  turnOffButtons();
}


