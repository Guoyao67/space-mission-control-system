/**
 * Formats astronanut into a readable string
 *
 * Given an astronautId, returns a formatted string in
 * "Rank {rank} {nameFirst} {nameLast}"
 *
 * @param astronautId - Unique ID of the astronaut
 *
 * @returns Formatted string if the astronaut exists
 * @returns { error: string } if the astronautId is invalid
 */
import { getData } from '../dataStore';
import HTTPError from 'http-errors';

export function astronautFormat(astronautId: number): string | { error: string} {
  const data = getData();

  const astronaut = data.astronauts.find(a => a.astronautId === astronautId);

  if (!astronaut) {
    throw HTTPError(400, 'Invalid astronautId');
  }

  return `${astronaut.rank} ${astronaut.nameFirst} ${astronaut.nameLast}`;
}
