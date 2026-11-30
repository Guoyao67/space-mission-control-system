import createHttpError from 'http-errors';
import { getData } from '../dataStore';

/**
 * Retrieves the user ID associated with a specific session ID, throwing a 401 error if the session is invalid.
 * @param controlUserSessionId The unique session string to be validated against the data store.
 */
export function getUserId(controlUserSessionId: string): number {
  const data = getData();
  const userId = data.sessionCheckList[controlUserSessionId];
  if (userId === undefined) {
    throw createHttpError(401, 'User ID not found.');
  }
  return userId;
}
