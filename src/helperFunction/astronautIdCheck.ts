/**
 * Check if the provided astronautId exists
 *
 * @param {DataStore} currentData
 * @param {number} astronautId
 * @returns error object if astronautId is invalid, otherwise an empty object
 */
import type { DataStore, AuthError } from '../type';
import HTTPError from 'http-errors';

export function astronautIdCheck(
  currentData: DataStore,
  astronautId: number
): AuthError | Record<string, never> {
  const astronaut = currentData.astronauts.find(astronaut => astronaut.astronautId === astronautId);
  if (!astronaut) {
    throw HTTPError(400, 'astronautId does not exist');
  }
  return {};
}
