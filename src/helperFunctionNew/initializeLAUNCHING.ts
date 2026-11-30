import { Launch, missionLaunchState } from '../type';
import { getTime } from './getTime';

/**
 * Transitions a launch to the LAUNCHING state and updates its last edited timestamp.
 *
 * @param {Launch} launch
 * @returns {Launch} The updated launch object in the LAUNCHING state
 */
export function initializeLAUNCHING(launch: Launch): Launch {
  launch.state = missionLaunchState.LAUNCHING;
  launch.timeLastEdited = getTime();

  return launch;
}
