/**
 * Get astronaut information from astronautId
 *
 * @param {number} controlUserId
 * @param {number} astronautId
 */
import { getData } from '../dataStore';
import HTTPError from 'http-errors';

export function adminAstronautInfo(controlUserId: number, astronautId: number) {
  const { astronauts, missions } = getData();

  const astronaut = astronauts.find(a => a.astronautId === astronautId);
  if (!astronaut) {
    throw HTTPError(400, 'Astronaut does not exist');
  }
  if (astronaut.controlUserId !== controlUserId) {
    throw HTTPError(403, 'Unauthorized access');
  }

  const assignedMission = astronaut.assignedMissionId !== null
    ? missions
      .filter(m => m.missionId === astronaut.assignedMissionId)
      .map(m => ({ missionId: m.missionId, objective: `[${m.target}] ${m.name}` }))[0] ?? null
    : null;

  return {
    astronautId: astronaut.astronautId,
    designation: `${astronaut.rank} ${astronaut.nameFirst} ${astronaut.nameLast}`,
    timeAdded: astronaut.timeCreated,
    timeLastEdited: astronaut.timeLastEdited,
    age: astronaut.age,
    weight: astronaut.weight,
    height: astronaut.height,
    assignedMission
  };
}
