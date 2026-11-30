import { Launch, missionLaunchState } from '../type';
import { getTime } from './getTime';

/**
 * Transitions a launch to the REENTRY state and updates its last edited timestamp.
 *
 * @param {Launch} launch
 * @returns {Launch} The updated launch object in the REENTRY state
 */
export function initializeReEntry(launch: Launch): Launch {
  launch.state = missionLaunchState.REENTRY;
  launch.timeLastEdited = getTime();

  return launch;
}
