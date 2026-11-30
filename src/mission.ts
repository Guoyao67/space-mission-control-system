// This file contains functions relating to:
// - adminMission*
import HTTPError from 'http-errors';
import { saveData } from './dataPersistence';
import { getData, setData } from './dataStore';
import { astronautFormat } from './helperFunction/astronautFormat';
import { DataStore, MissionIdResponse, astronautInfo, MissionInfoResponse, MissionListResponse } from './type';
import {
  controlUserIdCheck,
  missionNameValidity,
  missionDescriptionValidity,
  missionIdGen,
  missionTargetValidity,
  missionIdCheck
} from './helperFunction/index';

/**
 * Create a new mission owned by a control user.
 *
 * Rules (based on your existing helpers + common spec):
 * - controlUserId must exist (INVALID_CREDENTIALS)
 * - name must be valid (BAD_INPUT):
 *   - length 3..30
 *   - only letters/numbers/spaces
 *   - unique per owner (same controlUserId cannot reuse the same name)
 * - description length must be <= 400 (BAD_INPUT, empty allowed)
 * - target must be a string and length <= 100 (BAD_INPUT, empty allowed)
 *
 * On success:  return;
 * - creates a new mission with fields:
 *   { missionId, ownerControlUserId, name, description, target, timeCreated, timeLastEdited }
 * - returns { missionId }
 *
 * @param {number} controlUserId
 * @param {string} name
 * @param {string} description
 * @param {string} target
 * @returns {object} { missionId } on success, or { error, errorCategory } on failure
 */
// adminMissionCreate
function adminMissionCreate(controlUserId: number, name: string, description: string, target: string): MissionIdResponse {
  const store: DataStore = getData();

  // Must be a logged-in / valid control user
  controlUserIdCheck(store, controlUserId);

  // Mission name rules: length/characters + unique per same owner
  missionNameValidity(name, store, controlUserId);

  // Description length <= 400 (empty allowed)
  missionDescriptionValidity(description);

  // Target must be a string with length <= 100 (empty allowed)
  missionTargetValidity(target);

  const missionId = missionIdGen();
  const timestamp = Math.floor(Date.now() / 1000); // seconds since epoch

  store.missions.push({
    missionId,
    ownerControlUserId: controlUserId,
    name,
    description,
    target,
    timeCreated: timestamp,
    timeLastEdited: timestamp,
    assignedAstronautId: []
  });

  setData(store);
  saveData();
  return { missionId };
}

/**
 * Update the description of a mission.
 *
 * Rules (based on your existing helpers + common spec):
 * - controlUserId must exist (INVALID_CREDENTIALS)
 * - missionId must exist AND belong to this user (INACCESSIBLE_VALUE)
 * - description must be a string and length <= 400 (BAD_INPUT)
 *
 * @param {number} controlUserId
 * @param {number} missionId
 * @param {string} description
 * @returns {object} {} on success, or { error, errorCategory } on failure
 */
function adminMissionDescriptionUpdate(controlUserId: number, missionId: number, description: string) {
  const store = getData();

  // 1) Check user exists
  controlUserIdCheck(store, controlUserId);

  // 2) Check mission exists and ownership
  missionIdCheck(store, controlUserId, missionId);

  const mission = store.missions.find((m) => m.missionId === missionId) as DataStore['missions'][number];

  // 4) Validate description type + length
  if (typeof description !== 'string') {
    throw HTTPError(400, 'Description must be a string.');
  }

  missionDescriptionValidity(description);

  // 5) Update fields + timestamps
  const now = Math.floor(Date.now() / 1000);
  mission.description = description;
  mission.timeLastEdited = now;

  setData(store);
  saveData();
  return {};
}

/**
 * Get all of the relevant information about the current space mission.
 *
 * @param {number} controlUserId
 * @param {number} missionId
 * @returns mission object
 */
function adminMissionInfo(controlUserId: number, missionId: number): MissionInfoResponse {
  const data = getData();
  controlUserIdCheck(data, controlUserId);

  missionIdCheck(data, controlUserId, missionId);
  const mission = data.missions.find(mis => mis.missionId === missionId) as DataStore['missions'][number];

  let astronauts: astronautInfo[];

  if (mission.assignedAstronautId.length === 0) {
    astronauts = [];
  } else {
    astronauts = mission.assignedAstronautId.map(astronaut => ({
      astronautId: astronaut,
      designation: astronautFormat(astronaut) as string,
    }));
  }

  return {
    missionId: mission.missionId,
    name: mission.name,
    description: mission.description,
    target: mission.target,
    timeCreated: mission.timeCreated,
    timeLastEdited: mission.timeLastEdited,
    assignedAstronauts: astronauts,
  };
}

/**
 * adminMissionList
 *
 * @param {number} controlUserId
 * @returns missions object
 */
function adminMissionList(controlUserId: number): MissionListResponse {
  const data = getData();
  controlUserIdCheck(data, controlUserId);

  const userMissions = data.missions.filter(
    mission => mission.ownerControlUserId === controlUserId
  );

  const formalMissions = userMissions.map(mission => {
    return {
      missionId: mission.missionId,
      name: mission.name,
    };
  });

  return { missions: formalMissions };
}

/**
 * Update the name of the relevant space mission.
 * Rules (based on helper missionNameValidity):
 * - name must be 3..30 characters
 * - only alphanumeric + spaces
 * - must be unique for missions owned by the same controlUserId
 *
 * Extra for update:
 * - updating to the SAME existing name should be allowed
 * @param {number} controlUserId
 * @param {number} missionId
 * @param {string} name
 * @returns {object} empty object
 */
function adminMissionNameUpdate(controlUserId: number, missionId: number, name: string) {
  const data = getData();

  // 1) controlUserId must be valid (INVALID_CREDENTIALS if not)
  controlUserIdCheck(data, controlUserId);

  // 2) missionId must exist and be owned by this user
  missionIdCheck(data, controlUserId, missionId);
  const mission = data.missions.find(m => m.missionId === missionId) as DataStore['missions'][number];

  // 3) Validate name with the SAME rules as missionNameValidity, but handle update case:
  //    - allow setting to the mission's current name
  //    - duplicate check should exclude this missionId
  if (typeof name !== 'string') {
    // helper doesn't check type, but we keep BAD_INPUT for invalid names
    throw HTTPError(400, 'Name must be a string.');
  }

  if (name === '') {
    throw HTTPError(400, 'Empty name.');
  }

  if (name.length > 30 || name.length < 3) {
    throw HTTPError(400, 'Name too long or too short.');
  }

  const isValidChars = /^[a-zA-Z0-9 ]+$/.test(name);
  if (!isValidChars) {
    throw HTTPError(400, 'Invalid characters.');
  }

  const duplicate = data.missions.some(m =>
    m.ownerControlUserId === controlUserId &&
    m.name === name &&
    m.missionId !== missionId
  );

  if (duplicate) {
    throw HTTPError(400, 'Name existed under same userId.');
  }

  // 4) Update mission and timestamp
  mission.name = name;
  mission.timeLastEdited = Math.floor(Date.now() / 1000);

  setData(data);
  saveData();
  return {};
}

// adminMissionRemove
/**
 * Given a particular missionId, permanently remove the space mission.
 *
 * @param {number} controlUserId
 * @param {number} missionId
 * @returns
 */
function adminMissionRemove(controlUserId: number, missionId: number) {
  const data = getData();
  controlUserIdCheck(data, controlUserId);
  missionIdCheck(data, controlUserId, missionId);

  const missionIndex = data.missions.findIndex(m => m.missionId === missionId);
  const mission = data.missions[missionIndex];

  if (mission.assignedAstronautId && mission.assignedAstronautId.length > 0) {
    throw HTTPError(400, 'Cannot delete mission while astronauts are assigned');
  }

  data.missions.splice(missionIndex, 1);
  setData(data);
  saveData();
  return {};
}

/**
 * Update the target of a mission.
 *
 * Rules (based on existing helpers + common spec):
 * - controlUserId must exist (INVALID_CREDENTIALS)
 * - missionId must exist AND belong to this user (INACCESSIBLE_VALUE)
 * - target must be a string and length <= 100 (BAD_INPUT), empty string allowed
 *
 * @param {number} controlUserId
 * @param {number} missionId
 * @param {string} target
 * @returns {object} {} on success, or { error, errorCategory } on failure
 */
function adminMissionTargetUpdate(controlUserId: number, missionId: number, target: string) {
  const store = getData();

  // 1) Check user exists
  controlUserIdCheck(store, controlUserId);

  // 2) Check mission exists and ownership
  missionIdCheck(store, controlUserId, missionId);
  const mission = store.missions.find((m) => m.missionId === missionId) as DataStore['missions'][number];

  // 4) Validate target (helper returns boolean)
  missionTargetValidity(target);

  // 5) Update + timestamp
  mission.target = target;
  mission.timeLastEdited = Math.floor(Date.now() / 1000);

  setData(store);
  saveData();
  return {};
}

export {
  adminMissionCreate,
  adminMissionDescriptionUpdate,
  adminMissionInfo,
  adminMissionList,
  adminMissionNameUpdate,
  adminMissionRemove,
  adminMissionTargetUpdate
};
