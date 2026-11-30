import { getData } from '../dataStore';
import { Launch, missionLaunchState } from '../type';
import { getTime } from './getTime';

/**
 * Transitions a launch to the MISSION_COMPLETE state and records the deployment time for the associated payload.
 *
 * @param {Launch} launch
 * @returns {Launch} The updated launch object in the MISSION_COMPLETE state
 */
export function initializeMissionComplete(launch: Launch): Launch {
  launch.state = missionLaunchState.MISSION_COMPLETE;
  launch.timeLastEdited = getTime();

  // for bonus 2
  const data = getData();
  const payload = data.payloads.find(p => p.payloadId === launch.payloadId);
  if (payload) {
    payload.timeOfDeployment = launch.timeLastEdited;
  }

  return launch;
}
