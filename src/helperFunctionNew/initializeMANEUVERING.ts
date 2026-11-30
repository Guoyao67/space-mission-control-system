import { Launch, missionLaunchState } from '../type';
import { getTime } from './getTime';

/**
 * Transitions a launch to the MANEUVERING state and updates its last edited timestamp.
 *
 * @param {Launch} launch
 * @returns {Launch} The updated launch object in the MANEUVERING state
 */
export function initializeMANEUVERING(launch: Launch): Launch {
  launch.state = missionLaunchState.MANEUVERING;
  launch.timeLastEdited = getTime();

  return launch;
}
