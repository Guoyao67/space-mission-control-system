import { randomUUID } from 'crypto';

/**
 * Generate a random sessionid
 * no param
 * @returns {string} A generated session ID.
 */
export function controlUserSessionIdGen(): string {
  // as low chance of getting duplicated ids, will not check by getData
  return randomUUID();
}
