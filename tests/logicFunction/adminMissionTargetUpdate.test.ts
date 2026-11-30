import { adminAuthRegister } from '../../src/auth';
import { adminMissionCreate } from '../../src/mission';
import { adminMissionTargetUpdate } from '../../src/mission';
import { getData,  } from '../../src/dataStore';
import { clear } from '../../src/other';
import { errorCategories } from '../../src/testSamples';
import { getUserId } from '../../src/helperFunction';
import { LoginResponse, MissionIdResponse, Mission } from './../../src/type';


// Reset the in-memory datastore before each test so tests don't affect each other
beforeEach(() => {
  clear();
});

describe('adminMissionTargetUpdate', () => {
  test('success: updates mission target and updates timeLastEdited', () => {
    // We control Date.now() so "before" and "after" timestamps are guaranteed different
    const dateNowSpy = jest.spyOn(Date, 'now');

    const t1 = 1710000000000; // ms timestamp used during mission creation
    const t2 = t1 + 5000; // ms timestamp used during update (+5s)

    // Create user + mission at time t1
    dateNowSpy.mockReturnValue(t1);
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 11', 'Desc', 'OldTarget') as MissionIdResponse;

    // Grab old timeLastEdited so we can confirm it changes after update
    const before = (getData().missions.find(m => m.missionId === missionId) as Mission).timeLastEdited;

    // Update at time t2
    dateNowSpy.mockReturnValue(t2);
    const res = adminMissionTargetUpdate(controlUserId, missionId, 'NewTarget');

    // On success this function should return an empty object
    expect(res).toEqual({});

    // Confirm datastore mission record was updated
    const updated = getData().missions.find(m => m.missionId === missionId) as Mission;
    expect(updated.target).toBe('NewTarget');

    // Our implementation stores seconds, so timeLastEdited should equal floor(ms/1000)
    expect(updated.timeLastEdited).toBe(Math.floor(t2 / 1000));

    // Extra safety check: timeLastEdited should not go backwards
    expect(updated.timeLastEdited).toBeGreaterThanOrEqual(before);

    // Always restore spy so it doesn't affect other tests
    dateNowSpy.mockRestore();
  });

  test('success: allows empty string target', () => {
    // Empty string target is allowed by missionTargetValidity
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;
    const { missionId } = adminMissionCreate(controlUserId, 'Gemini 4', 'Desc', 'Orbit') as MissionIdResponse;

    const res = adminMissionTargetUpdate(controlUserId, missionId, '');
    expect(res).toEqual({});

    // Target should be updated to empty string
    const updated = getData().missions.find(m => m.missionId === missionId) as Mission;
    expect(updated.target).toBe('');
  });

  test('INVALID_CREDENTIALS: rejects when controlUserId does not exist', () => {
    // If the userId is not in dataStore.controlUsers, helper controlUserIdCheck should fail
    const res = adminMissionTargetUpdate(999, 1, 'Moon');

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INVALID_CREDENTIALS,
    });
  });

  test('INACCESSIBLE_VALUE: rejects when missionId does not exist', () => {
    // Valid user, but missionId not found in dataStore.missions
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    const res = adminMissionTargetUpdate(controlUserId, 999999, 'Moon');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('INACCESSIBLE_VALUE: rejects when mission belongs to another user', () => {
    // Mission exists, but the caller is not the owner (ownerControlUserId mismatch)
    const u1 = adminAuthRegister('u1@b.com', 'password123', 'Paul', 'Yu') as LoginResponse;
    const id1 = getUserId(u1.controlUserSessionId) as number;
    const u2 = adminAuthRegister('u2@b.com', 'password123', 'John', 'Doe') as LoginResponse;
    const id2 = getUserId(u2.controlUserSessionId) as number;


    const { missionId } = adminMissionCreate(id1, 'Apollo 11', 'Desc', 'Moon') as MissionIdResponse;

    const res = adminMissionTargetUpdate(id2, missionId, 'Mars');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('BAD_INPUT: rejects when target is not a string', () => {
    // missionTargetValidity requires target to be a string
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 12', 'Desc', 'Moon') as MissionIdResponse;

    const res = adminMissionTargetUpdate(controlUserId, missionId, (123 as unknown as string));
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('BAD_INPUT: rejects when target is longer than 100 chars', () => {
    // missionTargetValidity rejects strings with length > 100
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 13', 'Desc', 'Moon') as MissionIdResponse;

    const longTarget = 'a'.repeat(101);
    const res = adminMissionTargetUpdate(controlUserId, missionId, longTarget);

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });
});
