import { data } from '../dataStore';

/**
 * Generates a new unique launch ID by incrementing the current maximum ID in the data store.
 *
 * @returns {number} The next available launch ID
 */
export function launchIdGen(): number {
  if (!data.launches || data.launches.length === 0) {
    return 1;
  }

  const maxId = Math.max(...data.launches.map(u => u.launchId));
  return maxId + 1;
}
