import createHttpError from 'http-errors';
import validator from 'validator';

// emailValidator.ts
/**
 * Checks if the email string is valid
 * Returns true if valid, false otherwise
 */

export function isValidEmail(email: string): boolean {
  if (!email) throw createHttpError(400, 'emial cannot be empty');
  if (!validator.isEmail(email)) {
    throw createHttpError(400, 'Invalid email');
  }
  return true;
}
