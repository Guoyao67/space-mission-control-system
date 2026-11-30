/**
 * adminAstronautAssignAstronaut
 *
 * Assigns an astronaut to a mission
 *
 * @param controlUserId - user id of the logged in control user
 * @param missionId - mission to assign for astronaut
 * @param astronautId - astronaut id to assign
 *
 * 401 - invalid controlUserId
 * 400 - mission does not exist
 * 400 - astronaut does not exist
 * 400 - astronaut id does not match control user sessioin id
 * 400 - astronaut already has an assigned mission
 */
import { getData, setData } from '../dataStore';
import { missionIdCheck } from '../helperFunction/missionIdCheck';
import { astronautIdCheck } from '../helperFunction/astronautIdCheck';
import { controlUserIdCheck } from '../helperFunction/controlUserIdCheck';
import HTTPError from 'http-errors';
import { saveData } from '../dataPersistence';

export function adminAstronautAssignAstronaut(controlUserId: number, missionId: number, astronautId: number) {
  const data = getData();

  controlUserIdCheck(data, controlUserId);

  missionIdCheck(data, controlUserId, missionId);

  astronautIdCheck(data, astronautId);

  const mission = data.missions.find(m => m.missionId === missionId);
  const astronaut = data.astronauts.find(a => a.astronautId === astronautId);

  if (!mission || !astronaut) {
    throw HTTPError(400, 'missionId or astronautId is not found');
  }

  if (astronaut.controlUserId !== controlUserId) {
    throw HTTPError(403, 'astronaut does not belong to this control user');
  }

  if (astronaut.assignedMissionId !== null) {
    throw HTTPError(400, 'The astronaut is already assigned to another mission');
  }

  if (mission.assignedAstronautId.includes(astronautId)) {
    throw HTTPError(400, 'Astronaut already assigned to this mission');
  }

  mission.assignedAstronautId.push(astronautId);
  astronaut.assignedMissionId = missionId;

  const now = Math.floor(Date.now() / 1000);
  mission.timeLastEdited = now;
  astronaut.timeLastEdited = now;

  setData(data);
  saveData();
  return {};
}
