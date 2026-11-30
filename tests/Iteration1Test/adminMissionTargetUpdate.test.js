import { adminAuthRegister } from '../auth.js';
import { adminMissionCreate } from '../mission.js';
import { adminMissionTargetUpdate } from '../mission.js';
import { getData } from '../dataStore.js';
import { clear } from '../other.js';
import { errorCategories } from '../testSamples.js';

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
    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 11', 'Desc', 'OldTarget');

    // Grab old timeLastEdited so we can confirm it changes after update
    const before = getData().missions.find(m => m.missionId === missionId).timeLastEdited;

    // Update at time t2
    dateNowSpy.mockReturnValue(t2);
    const res = adminMissionTargetUpdate(controlUserId, missionId, 'NewTarget');

    // On success this function should return an empty object
    expect(res).toEqual({});

    // Confirm datastore mission record was updated
    const updated = getData().missions.find(m => m.missionId === missionId);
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
    const { controlUserId } = adminAuthRegister('c@d.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Gemini 4', 'Desc', 'Orbit');

    const res = adminMissionTargetUpdate(controlUserId, missionId, '');
    expect(res).toEqual({});

    // Target should be updated to empty string
    const updated = getData().missions.find(m => m.missionId === missionId);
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
    const { controlUserId } = adminAuthRegister('e@f.com', 'password123', 'Paul', 'Yu');

    const res = adminMissionTargetUpdate(controlUserId, 999999, 'Moon');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('INACCESSIBLE_VALUE: rejects when mission belongs to another user', () => {
    // Mission exists, but the caller is not the owner (ownerControlUserId mismatch)
    const u1 = adminAuthRegister('u1@b.com', 'password123', 'Paul', 'Yu');
    const u2 = adminAuthRegister('u2@b.com', 'password123', 'John', 'Doe');

    const { missionId } = adminMissionCreate(u1.controlUserId, 'Apollo 11', 'Desc', 'Moon');

    const res = adminMissionTargetUpdate(u2.controlUserId, missionId, 'Mars');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('BAD_INPUT: rejects when target is not a string', () => {
    // missionTargetValidity requires target to be a string
    const { controlUserId } = adminAuthRegister('g@h.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 12', 'Desc', 'Moon');

    const res = adminMissionTargetUpdate(controlUserId, missionId, 123);
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('BAD_INPUT: rejects when target is longer than 100 chars', () => {
    // missionTargetValidity rejects strings with length > 100
    const { controlUserId } = adminAuthRegister('i@j.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 13', 'Desc', 'Moon');

    const longTarget = 'a'.repeat(101);
    const res = adminMissionTargetUpdate(controlUserId, missionId, longTarget);

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });
});
