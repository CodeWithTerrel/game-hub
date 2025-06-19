import crypto from 'crypto-js'

/**
 * Hashes a given password and returns a SHA256 compliant hashed string
 * @param password
 * @returns {string}
 */
export function hashPassword(password) {
  return crypto.SHA256(password).toString(crypto.enc.Hex);
}

/**
 * Compares a given plaintext string password vs a given hash
 * Returns true if the hashed representation of the plaintext password matches the given hash
 * @param password
 * @param hash
 * @returns {boolean}
 */
export function verifyPasswordToHash(password, hash) {
  return hashPassword(password) === hash;
}
