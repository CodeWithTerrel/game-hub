/*
 Filename:    contact-page.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Contact Page Component
              Acts like a "Page" and can be used in the router in main.js
*/

import renderCounter from './components/counter.js'

/**
 * Render function to inject content into an HTML element
 * @param {*} element - HTML element target container
 * @param {*} params - optional values, objects, or functions needed to render on the page
 */
export default function renderContactPage(
    element = document.createElement('div'), /*default - new div element*/
    params = { title: 'Contact' } /*default*/
) {
  // set the content of the element
  element.innerHTML = `
    <div>
        <h1><img src="javascript.svg" class="logo vanilla" alt="JavaScript logo" />
        ${params.title}</h1>
        <div class="btn-group">
        <button type="button" class="btn btn-primary">hi</button>
        <button type="button" class="btn btn-primary">there</button>
        <button type="button" class="btn btn-primary">is an error</button>       
        </div>
    </div>
    `;

  // pass by reference object to send as params argument to multiple components
  const sharedParams = {
    count: 0,
    incr: function () { this.count++; }
  };

/*  const listenParams = {
    countVal: 0,
    get count() { return this.countVal; },
    set count(val) {this.countVal = val; this.countListener(val)},
    countListener: function (val) {},
    registerListener: function (externalListener) { this.countListener = externalListener; },
    incr: function () { this.count++; }
  };
  listenParams.registerListener((val) => console.log(`New Value: ${val}`));*/

  // look for 1st button element and pass by reference params object
  renderCounter(document.querySelector('.btn'), sharedParams);

  // look for 2nd button element and pass by reference params object
  renderCounter(document.querySelector('.btn:nth-child(2)'), sharedParams);

  // look for 3rd button element and DO NOT pass the params argument so that the default params object is used
  renderCounter(document.querySelector('.btn:nth-child(3)'));

  //return the element in case it is needed for further logic
  return element;
};
