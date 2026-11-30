// This file contains functions relating to:
// - adminAuth*
// - adminControlUser*
import { saveData } from './dataPersistence';
import { getData, setData } from './dataStore';
import { DataStore, AuthError, LoginResponse, UserDetailsResponse } from './type';

import {
  passwordValidity,
  controlUserIdGen,
  isValidName,
  isValidEmail,
  controlUserIdCheck,
  controlUserSessionIdGen,
  hashPassword,
  getUserId,
} from './helperFunction/index';
import createHttpError from 'http-errors';

// adminAuthLogin
/**
 * Given a registered user's email and password returns their controlUserSessionId value.
 *
 * @param {string} email
 * @param {number} passwordHash
 * @returns object
 */
function adminAuthLogin(email: string, password: string): LoginResponse | AuthError {
  const data: DataStore = getData();

  const user = data.controlUsers.find(user => user.email.toLocaleLowerCase() === email.toLocaleLowerCase());

  if (!user) {
    throw createHttpError(400, 'Email not registered');
  }

  const passwordHash = hashPassword(password);

  if (user.passwordHash !== passwordHash) {
    user.numFailedPasswordsSinceLastLogin++;
    setData(data);
    saveData();

    throw createHttpError(400, 'Incorrect password');
  }

  const sessionId = controlUserSessionIdGen();
  user.sessionIds.push(sessionId);

  data.sessionCheckList[sessionId] = user.controlUserId;

  user.numSuccessfulLogins++;
  user.numFailedPasswordsSinceLastLogin = 0;

  setData(data);
  saveData();

  return { controlUserSessionId: sessionId };
}

// adminAuthRegister
/**
 * Register a mission control user and return their controlUserId
 *
 * @param {string} email
 * @param {string} password
 * @param {string} nameFirst
 * @param {string} nameLast
 * @returns
 */
function adminAuthRegister(email: string, password: string, nameFirst: string, nameLast: string): AuthError | LoginResponse {
  const data = getData();
  isValidEmail(email);

  if (data.controlUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw createHttpError(400, 'Email is used by another user');
  }

  passwordValidity(password);

  isValidName(nameFirst);

  isValidName(nameLast);

  const controlUserId = controlUserIdGen();
  const controlUserSessionId = controlUserSessionIdGen();

  const numSuccessfulLogins = 1;
  const numFailedPasswordsSinceLastLogin = 0;
  const hash = hashPassword(password);

  data.controlUsers.push({ controlUserId, email, nameFirst, nameLast, passwordHash: hash, numSuccessfulLogins, numFailedPasswordsSinceLastLogin, oldPasswordHashList: [], sessionIds: [controlUserSessionId] });
  data.sessionCheckList[controlUserSessionId] = controlUserId;

  setData(data);
  saveData();

  return { controlUserSessionId: controlUserSessionId };
}

/**
 * Returns the stored details associated with a mission control user matched by their controlUserId
 *
 * @param {number} controlUserId
 * @returns controlUser object
 */
function adminControlUserDetails(controlUserId: number): AuthError | UserDetailsResponse {
  const data: DataStore = getData();
  controlUserIdCheck(data, controlUserId);

  const user = data.controlUsers.find(user => user.controlUserId === controlUserId);

  return {
    user: {
      controlUserId: user.controlUserId,
      name: user.nameFirst + ' ' + user.nameLast,
      email: user.email,
      numSuccessfulLogins: user.numSuccessfulLogins,
      numFailedPasswordsSinceLastLogin: user.numFailedPasswordsSinceLastLogin,
    }
  };
}

// adminControlUserDetailsUpdate
/**
 * Updates the stored details of a mission control user
 *
 * @param {number} controlUserId
 * @param {string} email
 * @param {string} nameFirst
 * @param {string} nameLast
 * @returns empty object
 */
function adminControlUserDetailsUpdate(controlUserId: number, email: string, nameFirst: string, nameLast: string): AuthError | Record<string, never> {
  const data: DataStore = getData();

  controlUserIdCheck(data, controlUserId);

  const user = data.controlUsers.find(u => u.controlUserId === controlUserId);

  isValidEmail(email);

  const emailUsed = data.controlUsers.some(u => u.email.toLowerCase() === email.toLowerCase() && u.controlUserId !== controlUserId);
  if (emailUsed) {
    throw createHttpError(400, 'Email is currently used by another user');
  }

  isValidName(nameFirst);

  isValidName(nameLast);

  user.email = email;
  user.nameFirst = nameFirst;
  user.nameLast = nameLast;

  setData(data);
  saveData();

  return {};
}

// adminControlUserPasswordUpdate
/**
 * Updates the password of a logged in control user
 *
 * @param {number} controlUserId
 * @param {string} oldPassword
 * @param {string} newPassword
 * @returns error | empty object
 */
function adminControlUserPasswordUpdate(controlUserId: number, oldPassword: string, newPassword: string): AuthError | Record<string, never> {
  const data: DataStore = getData();

  controlUserIdCheck(data, controlUserId);

  const user = data.controlUsers.find(u => u.controlUserId === controlUserId);

  const oldPasswordHash = hashPassword(oldPassword);
  const newPasswordHash = hashPassword(newPassword);

  if (user.passwordHash !== oldPasswordHash) {
    throw createHttpError(400, 'Old password is incorrect');
  }

  if (newPasswordHash === oldPasswordHash) {
    throw createHttpError(400, 'New password cannot be the same as old password');
  }

  if (user.oldPasswordHashList && user.oldPasswordHashList.includes(newPasswordHash)) {
    throw createHttpError(400, 'New password has already been used before');
  }

  passwordValidity(newPassword);

  user.oldPasswordHashList.push(user.passwordHash);

  user.passwordHash = newPasswordHash;

  setData(data);
  saveData();

  return {};
}

/**
 * Logs out a user by removing their session ID from their user record and the active session checklist.
 * * @param {string} controlUserSessionId - The unique session identifier to be invalidated
 * @returns {Record<string, never> | AuthError} An empty object on success, or an AuthError if validation fails
 */
function adminAuthLogout(controlUserSessionId: string): Record<string, never> | AuthError {
  const controlUserId = getUserId(controlUserSessionId); // check if is valid sessionId
  const data = getData();

  controlUserIdCheck(data, controlUserId);

  const user = data.controlUsers.find(u => u.controlUserId === controlUserId);

  const index = user.sessionIds.indexOf(controlUserSessionId);
  if (index !== -1) {
    user.sessionIds.splice(index, 1);
  }
  delete data.sessionCheckList[controlUserSessionId];
  setData(data);
  saveData();

  return {};
}

export {
  adminAuthLogin,
  adminAuthRegister,
  adminAuthLogout,
  adminControlUserDetails,
  adminControlUserDetailsUpdate,
  adminControlUserPasswordUpdate,
};
