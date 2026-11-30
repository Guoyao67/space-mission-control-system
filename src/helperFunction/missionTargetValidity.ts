import createHttpError from 'http-errors';

/**
 * Check whether `target` is a valid mission target.
 * Rules (from spec): target must be a string, and length must be <= 100.
 * Empty string is allowed.
 *
 * @param {*} target
 * @returns {boolean}
 */
function missionTargetValidity(target: string): boolean {
  if (typeof target !== 'string') {
    throw createHttpError(400, 'Invalid mission target');
  }

  if (target.length > 100) {
    throw createHttpError(400, 'Invalid mission target');
  }

  return true;
}

export { missionTargetValidity };
