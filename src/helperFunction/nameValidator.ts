/**
 * nameValidator.ts
 *
 * This function checks if a given name is valid following these rules:
 * 1. Name must be between 2 and 20 charactors long.
 * 2. Name may only contrain letters, spaces, hyphens
 *
 * Returns:
 * - Different error messages depending on the case.
 */

import createHttpError from 'http-errors';

export function isValidName(name: string): boolean {
  if (name.length < 2 || name.length > 20) {
    throw createHttpError(400, 'name too long or too short');
  }
  const regex = /^[a-z \-']+$/i;

  if (!regex.test(name)) throw createHttpError(400, 'Invalid name');
  return true;
}
