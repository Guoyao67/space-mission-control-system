import { getData } from '../dataStore';
import HTTPError from 'http-errors';

/**
 * Validates that a mission exists and belongs to the specified user.
 *
 * @param {number} missionId
 * @param {number} controlUserId
 * @returns true if the mission is valid for the user, otherwise throws a 403 error
 */
export function checkMissionId(missionId: number, controlUserId: number) {
  // expect our dataStore to have 'missions' property
  const data = getData();
  // this assumes you have stored the 'owner' of a mission as 'controlUserId'
  const thisMission = data.missions.find((m) => m.missionId === missionId && m.ownerControlUserId === controlUserId);

  if (!thisMission) {
    throw HTTPError(403, `${missionId} is not a valid missionId for this user: ${controlUserId}`);
  }

  return true;
}
