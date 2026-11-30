import { getData } from '../dataStore';
import createHttpError from 'http-errors';

/**
 * Generates a list of astronaut summaries including their IDs and full formatted designations.
 *
 * @param {number[]} allocatedAstronautList
 * @returns an array of summary objects containing astronautId and designation
 */
export function genAllocatedAstronautSummary(allocatedAstronautList: number[]) {
  const data = getData();
  const summary = [];
  for (const astronautId of allocatedAstronautList) {
    // assumes you have a property called astronauts
    const currentAstronaut = data.astronauts.find((a) => a.astronautId === astronautId);
    if (!currentAstronaut) {
      throw createHttpError(400, 'astronautId not found');
    }
    summary.push({ astronautId: currentAstronaut.astronautId, designation: `${currentAstronaut.rank} ${currentAstronaut.nameFirst} ${currentAstronaut.nameLast}` });
  }
  return summary;
}
