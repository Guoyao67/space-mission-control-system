// This file contains functions relating to:
// - clear

import { setData } from './dataStore';

/**
 * Reset the state of the application back to the start.
 *
 *
 * @returns {object} empty object
 */
export function clear(): Record<string, never> {
  setData({
    controlUsers: [],
    missions: [],
    astronauts: [],
    sessionCheckList: {},
    launchVehicles: [],
    payloads: [],
    launches: [],
    messageHistory: []
  });

  return {};
}
