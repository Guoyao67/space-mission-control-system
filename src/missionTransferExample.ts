import { getData, setData } from './dataStore';
import { saveData } from './dataPersistence';
import createHttpError from 'http-errors';

/**
 * Transfers a space mission from one control User to another controlUser
 *
 * @param {number} controlUserId - The controlUserId of the current user
 * @param {number} missionId - The missionId of the mission to be transfered
 * @param {string} userEmail - the email address of the target controlUser who will be the new owner of the space mission
 *
 * @returns
 *  {}
 */
export function adminMissionTransfer(controlUserId: number, missionId: number, userEmail: string) {
  // assumes a dataModel of { controlUsers: [], missions: []}
  // potential errors:
  //   userEmail is not a real control user
  //   userEmail is the current logged in control user
  //   missionId refers to a space mission that has a name that is already used by the target user
  const data = getData();

  const targetUser = data.controlUsers.find((user) => user.email === userEmail);
  if (!targetUser) {
    throw createHttpError(400, `Can not find a control user with email: ${userEmail}`);
  }

  const thisUser = data.controlUsers.find((user) => user.controlUserId === controlUserId);
  // not a required check, just a legacy check from Iteration 1
  if (!thisUser) {
    throw createHttpError(400, `Can not find this control user with controlUserId: ${controlUserId}`);
  } else if (thisUser.email === userEmail) {
    throw createHttpError(400, `Can not transfer a mission to the same user: ${thisUser.email} -> ${userEmail}`);
  }

  const targetMission = data.missions.find((mission) => mission.missionId === missionId && mission.ownerControlUserId === controlUserId);

  // not a required check, just a legacy from Iteration 1
  if (!targetMission) {
    throw createHttpError(403, `Invalid mission to access: ${missionId}`);
  } else {
    const missionNameConflict = data.missions.find((mission) => mission.ownerControlUserId === targetUser.controlUserId && mission.name === targetMission.name);
    if (missionNameConflict) {
      throw createHttpError(400, `Can not transfer a mission to user: ${targetUser.email} as they they own a mission with the same name: ${targetMission.name}`);
    }
  }

  targetMission.ownerControlUserId = targetUser.controlUserId;
  setData(data);
  saveData();
  return {};
}
