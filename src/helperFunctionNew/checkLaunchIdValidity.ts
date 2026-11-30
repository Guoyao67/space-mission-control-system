import { getData } from '../dataStore';

/**
 * Verifies whether a given launchId exists within the data store.
 *
 * @param {number} launchId
 * @returns true if the launchId is found, otherwise false
 */
export function checkLaunchIdValidity(launchId: number) {
  const data = getData();
  return data.launches.some((launch) => launch.launchId === launchId);
}
