import { adminAuthRegister } from '../../src/auth';
import { adminMissionCreate } from '../../src/mission';
import { clear } from '../../src/other';
import { getData, setData } from '../../src/dataStore';
import { errorCategories } from '../../src/testSamples';
import { getUserId } from '../../src/helperFunction';
import { LoginResponse, MissionIdResponse } from './../../src/type';


// Keep each test independent: reset the shared in-memory store every time
beforeEach(() => {
  clear();
});

describe('adminMissionCreate', () => {
  test('creates a mission and saves correct fields into dataStore', () => {
    // Create a valid user first; missionCreate should reject invalid userIds
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // Valid inputs should return { missionId } with a numeric id
    const result = adminMissionCreate(
      controlUserId,
      'Apollo 11',
      'First moon landing mission',
      'Moon'
    );
    expect(result).toEqual({ missionId: expect.any(Number) });

    // Confirm mission is actually stored (not just returned)
    const store = getData();
    expect(store.missions).toHaveLength(1);

    // Check the stored mission matches what we created
    const created = store.missions[0];
    expect(created).toMatchObject({
      missionId: (result as MissionIdResponse).missionId,
      ownerControlUserId: controlUserId, // ownership links mission to the user
      name: 'Apollo 11',
      description: 'First moon landing mission',
      target: 'Moon',
    });

    // On create, both timestamps should exist and usually start equal
    expect(typeof created.timeCreated).toBe('number');
    expect(typeof created.timeLastEdited).toBe('number');
    expect(created.timeLastEdited).toBe(created.timeCreated);
  });

  test('returns INVALID_CREDENTIALS when controlUserId does not exist', () => {
    // Using a random controlUserId should fail the helper controlUserIdCheck
    const result = adminMissionCreate(9999, 'Apollo 11', '', '');

    // We mainly care about errorCategory (tests in this project usually do)
    expect(result).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.INVALID_CREDENTIALS,
    });
  });

  test('returns BAD_INPUT when mission name is too short', () => {
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // missionNameValidity requires name length between 3 and 30
    const result = adminMissionCreate(controlUserId, 'ab', '', '');

    expect(result).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('returns BAD_INPUT when mission name contains invalid characters', () => {
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // missionNameValidity only allows letters/numbers/spaces
    const result = adminMissionCreate(controlUserId, 'A***', '', '');

    expect(result).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('returns BAD_INPUT when mission name already exists under the same user', () => {
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // First mission with this name is allowed
    const first = adminMissionCreate(controlUserId, 'Mercury', '', '');
    expect(first).toEqual({ missionId: expect.any(Number) });

    // Second mission with the same name (same owner) should be rejected
    const second = adminMissionCreate(controlUserId, 'Mercury', '', '');

    expect(second).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('allows the same mission name for different users (uniqueness is per owner)', () => {
    // Two different users can both have a mission called "Mercury"
    const u1 = adminAuthRegister('u1@b.com', 'password123', 'Paul', 'Yu') as LoginResponse;
    const id1 = getUserId(u1.controlUserSessionId) as number;
    const u2 = adminAuthRegister('u2@b.com', 'password123', 'John', 'Doe') as LoginResponse;
    const id2 = getUserId(u2.controlUserSessionId) as number;

    const r1 = adminMissionCreate(id1, 'Mercury', '', '');
    expect(r1).toEqual({ missionId: expect.any(Number) });

    const r2 = adminMissionCreate(id2, 'Mercury', '', '');
    expect(r2).toEqual({ missionId: expect.any(Number) });
  });

  test('returns BAD_INPUT when description is longer than 400 chars', () => {
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // missionDescriptionValidity rejects > 400 characters
    const longDesc = 'a'.repeat(401);
    const result = adminMissionCreate(controlUserId, 'Apollo 11', longDesc, '');

    expect(result).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('returns BAD_INPUT when target is not a string', () => {
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // missionTargetValidity rejects non-string inputs
    const result = adminMissionCreate(controlUserId, 'Apollo 11', '', 123 as unknown as string);

    expect(result).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('returns BAD_INPUT when target is longer than 100 chars', () => {
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // missionTargetValidity rejects strings longer than 100
    const longTarget = 'x'.repeat(101);
    const result = adminMissionCreate(controlUserId, 'Apollo 11', '', longTarget);

    expect(result).toMatchObject({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT,
    });
  });

  test('missionIdGen integration: new missionId is max existing missionId + 1', () => {
    const controlUserId = getUserId((adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId) as number;

    // Preload missions so missionIdGen should return 6 next (max is 5)
    setData({
      controlUsers: getData().controlUsers,
      missions: [
        { missionId: 2, ownerControlUserId: controlUserId, name: 'Old 2', description: '', target: '', timeCreated: 1, timeLastEdited: 1, assignedAstronautId:[] },
        { missionId: 5, ownerControlUserId: controlUserId, name: 'Old 5', description: '', target: '', timeCreated: 1, timeLastEdited: 1, assignedAstronautId: [] },
      ],
      astronauts: [
        {
          astronautId: 888,
          controlUserId: 2,
          nameFirst: 'Jogn',
          nameLast: 'Smith',
          rank: 'Expert',
          age: 31,
          weight: 70,
          height: 178,
          timeCreated: 1234,
          timeLastEdited: 5678,
          assignedMissionId: 123,
        }, 
        {
          astronautId: 987,
          controlUserId: 5,
          nameFirst: 'Hello',
          nameLast: 'Space',
          rank: 'Robot-1',
          age: 20,
          weight: 80,
          height: 150,
          timeCreated: 1234,
          timeLastEdited: 5678,
          assignedMissionId: 1,
        }
      ],
      sessionCheckList: {
        'jjksshdbsnsgtdx': 111,
        'hjdudcdikdxkjhb': 333
      }
    });

    const result = adminMissionCreate(controlUserId, 'New Mission', '', '');
    expect(result).toEqual({ missionId: 6 });
  });
});
