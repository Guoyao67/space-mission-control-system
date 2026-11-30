/**
 * controlUserIdGen.js
 *
 * This function generates a unique ID for a mission control user.
 *
 * It keeps a simple counter internally and increments it each time the function is called.
 *
 * Returns:
 * - A unique integer ID for the user
 */

import { data } from '../dataStore';

export function controlUserIdGen(): number {
  if (!data.controlUsers || data.controlUsers.length === 0) {
    return 1;
  }

  const maxId = Math.max(...data.controlUsers.map(u => u.controlUserId));
  return maxId + 1;
}
