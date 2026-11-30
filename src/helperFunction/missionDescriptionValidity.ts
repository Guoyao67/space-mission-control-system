/**
 * Check if description is more than 400 characters long
 *
 * @param {string} description
 * @returns empty object if valid; error if exceed 400 characters
 */
import { AuthError } from '../type';
import HTTPError from 'http-errors';

export function missionDescriptionValidity(description: string): Record<string, never> | AuthError {
  if (description.length > 400) {
    throw HTTPError(400, 'Description too long');
  }
  return {};
}
