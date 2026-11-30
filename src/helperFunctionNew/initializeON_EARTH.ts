import { Launch, missionLaunchState } from '../type';
import { getTime } from './getTime';

/**
 * Transitions a launch to the ON_EARTH state, clears its allocated astronauts, and updates its last edited timestamp.
 *
 * @param {Launch} launch
 * @returns {Launch} The updated launch object in the ON_EARTH state
 */
export function initializeOnEarth(launch: Launch): Launch {
  launch.state = missionLaunchState.ON_EARTH;
  launch.allocatedAstronauts = [];
  launch.timeLastEdited = getTime();

  return launch;
}
