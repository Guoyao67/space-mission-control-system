/**
 * passwordValidity.js
 *
 *
 * This function checks if a given password is valid based on the following rules:
 * 1. Password must be at least 8 characters long.
 * 2. Password must contain at least one letter (a-z or A-Z).
 * 3. Password must contain at least one number (0-9).
 *
 *
 * Returns:
 * - Different error messages depending on the case.
 */
import createHttpError from 'http-errors';

export function passwordValidity(password: string) {
  if (password.length < 8) {
    throw createHttpError(400, 'Password is less than 8 characters');
  }

  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw createHttpError(400, 'Password must contain at least one number and at least one letter');
  }
}
