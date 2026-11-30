import crypto from 'crypto';
const globaleKey = 'dpst1093GroupApple';

/**
 * Hashes a password using the SHA-256 algorithm combined with a global secret key.
 *
 * @param {string} password
 * @returns {string} The resulting hash string in hexadecimal format
 */

export function hashPassword(password: string): string {
  // create a SHA-256 hash instance
  const hash = crypto.createHash('sha256');
  hash.update(password + globaleKey);
  // return the hash in hexadecimal format
  return hash.digest('hex');
}
