/**
 * Unassign an astronaut from a mission.
 *
 * @param {string} controlUserId
 * @param {number} missionId
 * @param {number} astronautId
 * @returns {object}
 */
import { getData, setData } from '../dataStore';
import { controlUserIdCheck } from '../helperFunction/controlUserIdCheck';
import { missionIdCheck } from '../helperFunction/missionIdCheck';
import { astronautIdCheck } from '../helperFunction/astronautIdCheck';
import HTTPError from 'http-errors';
import { DataStore } from '../type';
import { saveData } from '../dataPersistence';

export function adminAstronautUnassignAstronaut(controlUserId: number, missionId: number, astronautId: number): object {
  const data = getData();

  const userCheck = controlUserIdCheck(data, controlUserId);
  if ('error' in userCheck) {
    throw userCheck;
  }

  const missionCheck = missionIdCheck(data, controlUserId, missionId);
  if ('error' in missionCheck) {
    throw missionCheck;
  }

  const astronautCheck = astronautIdCheck(data, astronautId);
  if ('error' in astronautCheck) {
    throw astronautCheck;
  }

  const mission = data.missions.find(m => m.missionId === missionId);
  const astronaut = data.astronauts.find(a => a.astronautId === astronautId);

  if (!mission || !astronaut) {
    throw HTTPError(400, 'missionId or astronautId is not found');
  }

  if (astronaut.controlUserId !== controlUserId) {
    throw HTTPError(403, 'astronaut does not belong to this control user');
  }

  if (astronaut.assignedMissionId !== missionId) {
    throw HTTPError(400, 'astronaut is not assigned to this mission');
  }

  if (isAstroOnLaunch(data, astronautId)) {
    throw HTTPError(400, 'The astronaut is allocated to a launch.');
  }

  // remove astronautId from mission.assignedAstronautId
  mission.assignedAstronautId = mission.assignedAstronautId.filter(id => id !== astronautId);

  // clear astronaut's assigned mission
  astronaut.assignedMissionId = null;

  const now = Math.floor(Date.now() / 1000);
  mission.timeLastEdited = now;
  astronaut.timeLastEdited = now;

  setData(data);
  saveData();
  return {};
}

function isAstroOnLaunch(data: DataStore, astronautId: number) {
  for (const launch of data.launches) {
    if (launch.allocatedAstronauts.includes(astronautId)) {
      return true;
    }
  }
  return false;
}
