import createHttpError from 'http-errors';

/**
 * Check whether the provided astronaut rank is valid.
 *
 * @param {number} rank
 * @returns {boolean} true if rank is valid, otherwise false
 */
export function astronautRankValidity(rank: number): boolean {
  if (!Number.isInteger(rank)) {
    throw createHttpError(400, 'Invalid rank,');
  }
  if (rank < 1 || rank > 5) { // assumption data(change later)
    throw createHttpError(400, 'Rank too big or too small');
  }

  return true;
}
