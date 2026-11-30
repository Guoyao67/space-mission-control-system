/**
 * Check if the provided missionId matches an existing mission for this user
 *
 * @param {data} currentData
 * @param {number} controlUserId
 * @param {number} missionId
 * @returns error if mismatch; empty object when valid
 */
import { DataStore } from '../type';
import HTTPError from 'http-errors';

export function missionIdCheck(currentData: DataStore, controlUserId: number, missionId: number) {
  if (!currentData || !currentData.missions) {
    throw HTTPError(403, 'missing data or mission list');
  }
  const mission = currentData.missions.find(m => m.missionId === missionId);

  // missionId does not exist
  if (!mission) {
    throw HTTPError(403, 'mission does not exist');
  }

  // mission exists but does not belong to this user
  if (mission.ownerControlUserId !== controlUserId) {
    throw HTTPError(403, 'mission does not belong to this user');
  }
  return {};
}
