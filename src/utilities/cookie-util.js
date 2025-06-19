/*
 Filename:    cookie-util.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-02
 Purpose:     Cookie utilities
              Functions for easy setting and reading of cookies
*/

/**
 * Create a cookie associated with the current webpage
 * @param {string} name - the name of the cookie
 * @param {string} value - the value associated with the name
 * @param {number} numDaysBeforeExpiry (optional) - the number of days that
 *      cookie is valid for - specify negative to delete
 * Assumptions:
 *      name and value have not been escaped yet
 *      if numDaysBeforeExpiry is not specified or is 0,
 *          assume the cookie is to be a session type
 */
export function setCookie(name, value, numDaysBeforeExpiry){
    let cookie;   // the string we will eventually set document.cookie with
    let expirydate;

    cookie = encodeURIComponent(name) + "=" + encodeURIComponent(value);

    if ((numDaysBeforeExpiry !== undefined) &&
        (numDaysBeforeExpiry !== 0)){
        expirydate = new Date();
        expirydate.setDate(expirydate.getDate() + numDaysBeforeExpiry);
        cookie += ";expires=" + expirydate.toUTCString();
    }

    document.cookie = cookie;
}

/**
 * Return the cookie value associated with the specified name
 *      or an empty string if no match found
 * @param {string} name - the name to obtain a value for
 * @return {string} the cookie value associated with the specified name
 *          or undefined if no cookie exists
 * Assumptions: name has not been URI encoded
 */
export function readCookie(name){
    let value;
    let cookieString = document.cookie + ";";

    // let regExp = new RegExp(encodeURIComponent(name) + "=[a-zA-Z]*;");
    let regExp = new RegExp(encodeURIComponent(name) + "=(.*);");
    // return 2 things: resulting match + any capture groups
    let result = regExp.exec(cookieString);
    console.log(result);

    if ((result !== null) && (result.length === 2)) {
        value = result[1];
    }

    return value === undefined ? value : decodeURIComponent(value);
}
