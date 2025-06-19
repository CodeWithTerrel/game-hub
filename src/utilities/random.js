/**
 * Generates a pseudorandom integer between `0` (inclusive) and `range` (exclusive).
 * @param {number} range
 * @returns {number} a pseudorandom integer in the given range
 */
function randomInt(range) {
  return Math.floor(Math.random() * range);
  //return typeof b === "number"
  //	? a + randomInt(b - a)
  //	: Math.floor(Math.random() * a);
}

/**
 * Picks a random element from this array.
 * @template T
 * @this {T[]}
 * @returns {T} a random element from this array
 */
Array.prototype.pickRandom = function () {
  return this[randomInt(this.length)];
}

/**
 * Shuffles this array in-place.
 * @template T
 * @this {T[]}
 * @returns {T[]} the shuffled array
 */
Array.prototype.shuffle = function () {
  for (let i = this.length - 1; i > 0; i--) {
    let j = randomInt(i + 1);
    const temp = this[i];
    this[i] = this[j];
    this[j] = temp;
  }
  return this;
}
