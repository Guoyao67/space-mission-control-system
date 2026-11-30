import { adminAuthRegister } from '../auth.js';
import { adminMissionCreate } from '../mission.js';
import { adminMissionNameUpdate } from '../mission.js';
import { clear } from '../other.js';
import { getData } from '../dataStore.js';
import { errorCategories } from '../testSamples.js';

// Shared datastore is in-memory, so we clear it before each test
// to avoid one test affecting another.
beforeEach(() => {
  clear();
});

describe('adminMissionNameUpdate', () => {
  test('success: updates mission name and updates timeLastEdited', () => {
    // Create a valid user + a mission owned by that user
    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 11', 'Desc', 'Moon');

    // Capture the old timeLastEdited so we can confirm it changes after update
    const before = getData().missions.find(m => m.missionId === missionId).timeLastEdited;

    // Update the mission name (should return an empty object on success)
    const res = adminMissionNameUpdate(controlUserId, missionId, 'Apollo 12');
    expect(res).toEqual({});

    // Confirm the name is updated in the datastore
    const updated = getData().missions.find(m => m.missionId === missionId);
    expect(updated.name).toBe('Apollo 12');

    // Confirm the mission was "edited": timeLastEdited should be a number and not go backwards
    expect(typeof updated.timeLastEdited).toBe('number');
    expect(updated.timeLastEdited).toBeGreaterThanOrEqual(before);
  });

  test('INVALID_CREDENTIALS: rejects when controlUserId does not exist', () => {
    // controlUserIdCheck should fail and return INVALID_CREDENTIALS
    const res = adminMissionNameUpdate(9999, 1, 'Apollo 12');

    // In this project we mostly verify the errorCategory
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INVALID_CREDENTIALS,
    });
  });

  test('INACCESSIBLE_VALUE: rejects when missionId does not exist', () => {
    // Valid user, but missionId points to nothing
    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');

    const res = adminMissionNameUpdate(controlUserId, 999999, 'Apollo 12');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('INACCESSIBLE_VALUE: rejects when mission exists but is owned by another user', () => {
    // Create two users; mission belongs to u1, but u2 tries to update it
    const u1 = adminAuthRegister('u1@b.com', 'password123', 'Paul', 'Yu');
    const u2 = adminAuthRegister('u2@b.com', 'password123', 'John', 'Doe');

    const { missionId } = adminMissionCreate(u1.controlUserId, 'Apollo 11', 'Desc', 'Moon');

    const res = adminMissionNameUpdate(u2.controlUserId, missionId, 'Apollo 12');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('BAD_INPUT: rejects name that is too short', () => {
    // Name rules come from missionNameValidity: length must be 3..30
    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 11', 'Desc', 'Moon');

    const res = adminMissionNameUpdate(controlUserId, missionId, 'ab');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('BAD_INPUT: rejects name with invalid characters', () => {
    // Name rules: only letters/numbers/spaces are allowed
    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 11', 'Desc', 'Moon');

    const res = adminMissionNameUpdate(controlUserId, missionId, 'A***');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('BAD_INPUT: rejects duplicate name under the same user', () => {
    // Uniqueness is per owner: same user cannot have two missions with same name
    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');

    const m1 = adminMissionCreate(controlUserId, 'Apollo 11', 'Desc', 'Moon');
    const m2 = adminMissionCreate(controlUserId, 'Gemini 4', 'Desc', 'Orbit');

    // Try to rename Gemini 4 -> Apollo 11 (duplicate under same owner)
    const res = adminMissionNameUpdate(controlUserId, m2.missionId, 'Apollo 11');
    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('allows updating to the same existing name (should not be treated as duplicate)', () => {
    // Update-to-same-name should be allowed (duplicate check should exclude itself)
    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');
    const m1 = adminMissionCreate(controlUserId, 'Apollo 11', 'Desc', 'Moon');

    const res = adminMissionNameUpdate(controlUserId, m1.missionId, 'Apollo 11');
    expect(res).toEqual({});
  });
});
