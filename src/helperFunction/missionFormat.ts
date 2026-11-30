/**
 * Formats a mission into a readable string
 *
 * Given missionId, returns a string in:
 * "Mission {missionId}: {name}"
 *
 * @param missionId - Unique ID of the mission
 *
 * @returns Formatted string if the mission exists
 * @returns { error: string } if the missionId is invalid
 */
import { getData } from '../dataStore';
import HTTPError from 'http-errors';

export function missionFormat(missionId: number): string | { error: string } {
  const data = getData();

  const mission = data.missions.find(m => m.missionId === missionId);

  if (!mission) {
    throw HTTPError(403, 'Mission not found');
  }

  return `Mission ${mission.missionId}: ${mission.name}`;
}
