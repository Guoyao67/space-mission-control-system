import { Launch, missionLaunchState } from '../type';
import { getTime } from './getTime';

/**
 * Transitions a launch to the COASTING state and updates its last edited timestamp.
 *
 * @param {Launch} launch
 * @returns {Launch} The updated launch object in the COASTING state
 */
export function initializeCOASTING(launch: Launch): Launch {
  launch.state = missionLaunchState.COASTING;
  launch.timeLastEdited = getTime();

  return launch;
}
