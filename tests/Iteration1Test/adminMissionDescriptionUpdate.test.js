import { adminAuthRegister } from '../auth.js';
import { adminMissionCreate } from '../mission.js';
import { adminMissionDescriptionUpdate } from '../mission.js';
import { getData } from '../dataStore.js';
import { clear } from '../other.js';
import { errorCategories } from '../testSamples.js';

// Reset the in-memory datastore before each test so tests don't affect each other
beforeEach(() => {
  clear();
});

describe('adminMissionDescriptionUpdate', () => {
  test('success: updates mission description and updates timeLastEdited', () => {
    // We mock Date.now() so we can make "before" and "after" timestamps different reliably
    // (because production code uses Math.floor(Date.now() / 1000), which is seconds-level)
    const dateNowSpy = jest.spyOn(Date, 'now');

    const t1 = 1710000000000; // time for mission creation (ms)
    const t2 = t1 + 5000; // time for mission update (ms), 5 seconds later

    // Create user + mission at time t1
    dateNowSpy.mockReturnValue(t1);

    const { controlUserId } = adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 11', 'Old desc', 'Moon');

    // Grab the original timeLastEdited from the stored mission
    const before = getData().missions.find(m => m.missionId === missionId).timeLastEdited;

    // Update the mission at time t2
    dateNowSpy.mockReturnValue(t2);

    const res = adminMissionDescriptionUpdate(controlUserId, missionId, 'New desc');

    // On success, update functions in this project return {}
    expect(res).toEqual({});

    // Re-read mission from datastore to confirm the update was persisted
    const updated = getData().missions.find(m => m.missionId === missionId);

    // Confirm description changed
    expect(updated.description).toBe('New desc');

    // Confirm timeLastEdited is now the new timestamp (seconds)
    expect(updated.timeLastEdited).toBe(Math.floor(t2 / 1000));

    // Safe check: timeLastEdited should never go backwards
    expect(updated.timeLastEdited).toBeGreaterThanOrEqual(before);

    // Always restore mocks so other tests are not affected
    dateNowSpy.mockRestore();
  });

  test('success: allows empty string description', () => {
    // Empty description is allowed by the helper missionDescriptionValidity
    const { controlUserId } = adminAuthRegister('c@d.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Gemini 4', 'Some desc', 'Orbit');

    const res = adminMissionDescriptionUpdate(controlUserId, missionId, '');
    expect(res).toEqual({});

    // Confirm the empty string was stored
    const updated = getData().missions.find(m => m.missionId === missionId);
    expect(updated.description).toBe('');
  });

  test('INVALID_CREDENTIALS: rejects when controlUserId does not exist', () => {
    // If the userId is not in data.controlUsers, controlUserIdCheck should fail
    const res = adminMissionDescriptionUpdate(999, 1, 'New desc');

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INVALID_CREDENTIALS,
    });
  });

  test('INACCESSIBLE_VALUE: rejects when missionId does not exist', () => {
    // User exists, but missionId does not exist in data.missions
    const { controlUserId } = adminAuthRegister('e@f.com', 'password123', 'Paul', 'Yu');

    const res = adminMissionDescriptionUpdate(controlUserId, 999999, 'New desc');

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('INACCESSIBLE_VALUE: rejects when mission belongs to another user', () => {
    // Create two users; mission is owned by u1, but u2 tries to update it
    const u1 = adminAuthRegister('u1@b.com', 'password123', 'Paul', 'Yu');
    const u2 = adminAuthRegister('u2@b.com', 'password123', 'John', 'Doe');

    const { missionId } = adminMissionCreate(u1.controlUserId, 'Apollo 11', 'Desc', 'Moon');

    const res = adminMissionDescriptionUpdate(u2.controlUserId, missionId, 'New desc');

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE,
    });
  });

  test('BAD_INPUT: rejects when description is not a string', () => {
    // This function requires description to be a string
    const { controlUserId } = adminAuthRegister('g@h.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 12', 'Desc', 'Moon');

    const res = adminMissionDescriptionUpdate(controlUserId, missionId, 123);

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('BAD_INPUT: rejects when description is longer than 400 chars', () => {
    // missionDescriptionValidity rejects strings with length > 400
    const { controlUserId } = adminAuthRegister('i@j.com', 'password123', 'Paul', 'Yu');
    const { missionId } = adminMissionCreate(controlUserId, 'Apollo 13', 'Desc', 'Moon');

    const longDesc = 'a'.repeat(401);
    const res = adminMissionDescriptionUpdate(controlUserId, missionId, longDesc);

    expect(res).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });
});
