/**
 * Check if userControlId is logged in as user
 *
 * @param {data} currentData
 * @param {number} controlUserId
 * @returns error if invalid UserId; empty object if valid
 */
import { DataStore, AuthError } from '../type';
import HTTPError from 'http-errors';

export function controlUserIdCheck(currentData: DataStore, controlUserId: number): Record<string, never> | AuthError {
  const valid = currentData.controlUsers.some(user => user.controlUserId === controlUserId);
  if (!valid) {
    throw HTTPError(401, 'controlUserId does not exist.');
  }
  return {};
}
