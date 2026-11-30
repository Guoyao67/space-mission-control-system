import { getData } from '../dataStore';
import { AuthError } from '../type';
import HTTPError from 'http-errors';

/**
 * Validates if a user is the authorized owner of a specific mission.
 *
 * @param {number} missionId
 * @param {number} controlUserId
 * @returns an empty object if the user is the owner, otherwise throws a 403 error
 */
export function missionOwnerCheck(missionId: number, controlUserId: number): Record<string, never> | AuthError {
  const data = getData();
  const mission = data.missions.find(m => m.missionId === missionId);
  if (!mission) {
    throw HTTPError(403, 'Invalid missionId');
  }
  if (mission.ownerControlUserId !== controlUserId) {
    throw HTTPError(403, 'No access for current controlUser');
  }
  return { };
}
