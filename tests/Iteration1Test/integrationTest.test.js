// This is the integration test
import {
  adminMissionCreate,
  adminMissionDescriptionUpdate,
  adminMissionInfo,
  adminMissionList,
  adminMissionNameUpdate,
  adminMissionRemove,
  adminMissionTargetUpdate
} from '../mission';

import {
  adminAuthLogin,
  adminAuthRegister,
  adminControlUserDetails,
  adminControlUserDetailsUpdate,
  adminControlUserPasswordUpdate
} from '../auth';

import { clear } from '../other';

import { testData } from './testSampleData';
import { errorCategories } from '../testSamples';
import { getData } from '../dataStore';

// please refer to this information to create your test as we all writing one big test for now
// there's no clear needed in between each test
// we still use dataStore, this is a reference for our testing
const controlUser1 = {
  controlUserId: null, // please update this userId when creating the user in test
  nameFirst: 'James',
  nameLast: 'Candy',
  email: 'james.Candy@unsw.edu.au',

  numSuccessfulLogins: null,
  numFailedPasswordsSinceLastLogin: null,

  password: 'Password_345',
  oldPasswordList: ['Password_123'], // password_123 should be the password upon creation
};

const controlUser2 = {
  controlUserId: null, // please update this userId when creating the user in test
  nameFirst: 'John',
  nameLast: 'Smith',
  email: 'j.smith@unsw.edu.au',

  numSuccessfulLogins: null,
  numFailedPasswordsSinceLastLogin: null,

  password: '345_Password',
  oldPasswordList: ['123_Password'], // 123_password should be the password upon creation
};

beforeAll(() => {
  clear();
});

describe('Integration test', () => {
  test('create two Sample input controlUsers', () => {
    expect(controlUser1.controlUserId).toBe(null);
    expect(controlUser2.controlUserId).toBe(null);
  });

  test('register two users using the sample input', () => {
    const u1 = adminAuthRegister(controlUser1.email, controlUser1.oldPasswordList[0], controlUser1.nameFirst, controlUser1.nameLast);
    const u2 = adminAuthRegister(controlUser2.email, controlUser2.oldPasswordList[0], controlUser2.nameFirst, controlUser2.nameLast);

    controlUser1.controlUserId = u1.controlUserId;
    controlUser2.controlUserId = u2.controlUserId;

    expect(u1).toEqual({ controlUserId: controlUser1.controlUserId });
    expect(u2).toEqual({ controlUserId: controlUser2.controlUserId });

    expect(getData().controlUsers.length).toBe(2);
  });

  test('login user 1', () => {
    expect(adminAuthLogin(controlUser1.email, controlUser1.oldPasswordList[0]))
      .toEqual({ controlUserId: controlUser1.controlUserId });
  });

  test('create two sample controlUser', () => {
    expect(controlUser1.controlUserId).toEqual(expect.any(Number));
    expect(controlUser2.controlUserId).toEqual(expect.any(Number));
  });

  test('create Mission 1 for controlUser 1', () => {
    const m1 = adminMissionCreate(controlUser1.controlUserId, 'Mission 1', 'Desc 1', 'Target 1');
    expect(m1).toEqual({ missionId: expect.any(Number) });

    expect(getData().missions.length).toBe(1);
    expect(getData().missions[0].ownerControlUserId).toBe(controlUser1.controlUserId);
  });
  test('create Mission 2 for controlUser 1', () => {
    const mission2 = adminMissionCreate(
      controlUser1.controlUserId, 'Mission 2', 'Description 2', 'Target 2');

    expect(mission2).toEqual({ missionId: expect.any(Number) });

    const allMissions = getData().missions;
    const missions = [];
    for (let i = 0; i < allMissions.length; i++) {
      if (allMissions[i].ownerControlUserId === controlUser1.controlUserId) {
        missions.push(allMissions[i]);
      }
    }

    expect(missions.length).toBe(2);
  });
  test('list Missions for controlUser 1', () => {
    const missions = adminMissionList(controlUser1.controlUserId).missions;

    expect(missions.length).toBe(2);
    expect(missions).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: expect.any(String) }),
      expect.objectContaining({ name: expect.any(String) })
    ]));
  });

  test('update Mission 1 name for controlUser 1', () => {
    const mission = getData().missions.find(m => m.ownerControlUserId === controlUser1.controlUserId);

    const newName = 'NewMission 1';
    const result = adminMissionNameUpdate(controlUser1.controlUserId, mission.missionId, newName);

    expect(result).toEqual({});
  });

  test('update Mission 1 description for controlUser 1', () => {
    const mission = getData().missions.find(m => m.ownerControlUserId === controlUser1.controlUserId);

    const newDesc = 'NewDescription1';
    const result = adminMissionDescriptionUpdate(controlUser1.controlUserId, mission.missionId, newDesc);

    expect(result).toEqual({});
  });

  test('update Mission 1 target for controlUser 1', () => {
    const mission = getData().missions.find(m => m.ownerControlUserId === controlUser1.controlUserId);

    const newTarget = 'NewTarget1';
    const result = adminMissionTargetUpdate(controlUser1.controlUserId, mission.missionId, newTarget);

    expect(result).toEqual({});
  });
  let mission1Id;
  let mission2Id;

  test('Setup IDs for 11-15', () => {
    const data = getData();
    const m1 = data.missions.find(m => m.ownerControlUserId === controlUser1.controlUserId && m.name === 'NewMission 1');
    const m2 = data.missions.find(m => m.ownerControlUserId === controlUser1.controlUserId && m.name === 'Mission 2');

    expect(m1).toBeDefined();
    expect(m2).toBeDefined();

    mission1Id = m1.missionId;
    mission2Id = m2.missionId;
  });

  test('Mission info for Mission 1', () => {
    const result = adminMissionInfo(controlUser1.controlUserId, mission1Id);
    expect(result).toEqual({
      missionId: mission1Id,
      name: 'NewMission 1',
      description: 'NewDescription1',
      target: 'NewTarget1',
      timeCreated: expect.any(Number),
      timeLastEdited: expect.any(Number),
    });
  });

  test('remove Mission 2 for controlUser 1', () => {
    const result = adminMissionRemove(controlUser1.controlUserId, mission2Id);
    expect(result).toEqual({});
  });

  test('Mission list for controlUser 1', () => {
    const result = adminMissionList(controlUser1.controlUserId);
    expect(result.missions.length).toBe(1);
    expect(result.missions[0]).toEqual({
      missionId: mission1Id,
      name: 'NewMission 1',
    });
  });

  test('try to Mission info for Mission 1 using controlUser 2 - expect error', () => {
    const result = adminMissionInfo(controlUser2.controlUserId, mission1Id);
    expect(result).toEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });
  });

  test('update controlUser 1 details', () => {
    const newNameFirst = 'JamesUpdated';
    const result = adminControlUserDetailsUpdate(
      controlUser1.controlUserId,
      controlUser1.email,
      newNameFirst,
      controlUser1.nameLast
    );
    expect(result).toEqual({});

    controlUser1.nameFirst = newNameFirst;
  });

  test('show controlUser 1 user details', () => {
    expect(adminControlUserDetails(controlUser1.controlUserId)).toEqual({ user: { controlUserId: controlUser1.controlUserId, name: controlUser1.nameFirst + ' ' + controlUser1.nameLast, email: controlUser1.email, numSuccessfulLogins: 2, numFailedPasswordsSinceLastLogin: 0 } });
  });
  test('update controlUser 1 password to new password', () => {
    expect(adminControlUserPasswordUpdate(controlUser1.controlUserId, controlUser1.oldPasswordList[0], controlUser1.password)).toEqual({});
    expect(getData().controlUsers[0].password).toBe(controlUser1.password);
  });
  test('try login controlUser 1 with old password - expect error', () => {
    expect(adminAuthLogin(controlUser1.email, controlUser1.oldPasswordList[0])).toEqual({ error: expect.any(String), errorCategory: 'BAD_INPUT' });
    expect(adminControlUserDetails(controlUser1.controlUserId)).toEqual({ user: { controlUserId: controlUser1.controlUserId, name: controlUser1.nameFirst + ' ' + controlUser1.nameLast, email: controlUser1.email, numSuccessfulLogins: 2, numFailedPasswordsSinceLastLogin: 1 } });
  });
  test('login controlUser 1 with new password', () => {
    expect(adminAuthLogin(controlUser1.email, controlUser1.password)).toEqual({ controlUserId: controlUser1.controlUserId });
    expect(adminControlUserDetails(controlUser1.controlUserId)).toEqual({ user: { controlUserId: controlUser1.controlUserId, name: controlUser1.nameFirst + ' ' + controlUser1.nameLast, email: controlUser1.email, numSuccessfulLogins: 3, numFailedPasswordsSinceLastLogin: 0 } });
  });
  test('try update controlUser 1 with old password - expect error', () => {
    expect(adminControlUserPasswordUpdate(controlUser1.controlUserId, controlUser1.password, controlUser1.oldPasswordList[0])).toEqual({ error: expect.any(String), errorCategory: 'BAD_INPUT' });
    expect(getData().controlUsers[0].password).toBe(controlUser1.password);
    expect(getData().controlUsers[0].oldPasswordList[0]).toBe(controlUser1.oldPasswordList[0]);
  });
  test('update controlUser 1 name to new name', () => {
    controlUser1.nameFirst = 'Taylor';
    controlUser1.nameLast = 'Swift';
    expect(adminControlUserDetailsUpdate(controlUser1.controlUserId, controlUser1.email, controlUser1.nameFirst, controlUser1.nameLast)).toEqual({});
    expect(adminControlUserDetails(controlUser1.controlUserId).user.name).toBe(controlUser1.nameFirst + ' ' + controlUser1.nameLast);
  });
  test('try update controlUser 1 email to controlUser 2 email - expect error', () => {
    expect(adminControlUserDetailsUpdate(controlUser1.controlUserId, controlUser2.email, controlUser1.nameFirst, controlUser1.nameLast)).toEqual({ error: expect.any(String), errorCategory: 'BAD_INPUT' });
    clear();
  });
});
