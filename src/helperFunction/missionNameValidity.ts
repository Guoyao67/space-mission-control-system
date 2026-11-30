/**
 * Checks if name in 3-30 characters, with alphanumeric and space only
 *
 * @param {string} name
 * @param {data} currentData object data set
 * @param {number} controlUserId
 * @returns empty object {} if valid; error if invalid
 */
import { AuthError, DataStore } from '../type';
import HTTPError from 'http-errors';

export function missionNameValidity(name: string, currentData: DataStore, controlUserId: number): AuthError | Record<string, never> {
  // check name length
  if (name === '') {
    throw HTTPError(400, 'Empty name.');
  }
  if (name.length > 30 || name.length < 3) {
    throw HTTPError(400, 'Name too long or too short.');
  }
  const isValid = /^[a-zA-Z0-9 ]+$/.test(name);
  if (!isValid) {
    throw HTTPError(400, 'Invalid characters.');
  }
  const isExisted = currentData.missions.some(mission => mission.ownerControlUserId === controlUserId && mission.name === name);
  if (isExisted) {
    throw HTTPError(400, 'Name existed under same userId.');
  }
  return {};
}
