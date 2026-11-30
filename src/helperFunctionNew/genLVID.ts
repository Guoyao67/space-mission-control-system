
import { getData } from '../dataStore';

/**
 * Generates a new unique launch vehicle ID by incrementing the current maximum ID in the data store.
 *
 * @returns {number} The next available launch vehicle ID
 */
export function genLVID() {
  const data = getData();

  if (!data.launchVehicles || data.launchVehicles.length === 0) {
    return 1;
  }

  const maxId = Math.max(...data.launchVehicles.map((lv) => lv.launchVehicleId));
  return maxId + 1;
}
