import createHttpError from 'http-errors';

/**
 *
 * @param {any} missionId
 * @returns {boolean}
 */
export function missionIdValidity(missionId: number): boolean {
  if (typeof missionId !== 'number') {
    throw createHttpError(400, 'Invalid missionId');
  }

  if (!Number.isInteger(missionId)) {
    throw createHttpError(400, 'Invalid missionId');
  }

  if (missionId <= 0) {
    throw createHttpError(400, 'Invalid missionId');
  }

  return true;
}
