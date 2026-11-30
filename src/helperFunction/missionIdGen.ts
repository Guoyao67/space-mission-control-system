import { getData } from '../dataStore';

/**
 * Generate a new missionId.
 * It finds the current maximum missionId in dataStore.missions and returns max + 1.
 * If there is no mission yet, it returns 1.
 *
 * @returns {number} new missionId.
 */

function missionIdGen(): number {
  const store = getData();

  let maxId = 0;
  let i = 0;
  while (i < store.missions.length) {
    const mission = store.missions[i];

    // Only consider numeric missionId.
    if (typeof mission.missionId === 'number' && mission.missionId > maxId) {
      maxId = mission.missionId;
    }

    i += 1;
  }

  return maxId + 1;
}

export { missionIdGen };
