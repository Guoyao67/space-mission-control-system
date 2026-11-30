import { adminMissionRemove, adminMissionCreate, adminMissionList } from '../../src/mission';
import { adminAuthRegister } from '../../src/auth';
import { clear } from '../../src/other';
import { errorCategories } from '../../src/testSamples';
import { getUserId } from '../../src/helperFunction';
import { getuid } from 'process';
import { LoginResponse, MissionIdResponse, MissionListResponse } from './../../src/type';


describe('adminMissionRemove', () => {
  beforeEach(() => {
    clear();
  });

  test('error: controlUserId is not a valid user', () => {
    const result = adminMissionRemove(99999, 1);
    expect(result).toEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INVALID_CREDENTIALS
    });
  });

  test('error: missionId does not refer to a valid space mission', () => {
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Kirk') as LoginResponse;
    expect(user).toHaveProperty('controlUserSessionId');
    const id = getUserId(user.controlUserSessionId) as number;

    const result = adminMissionRemove(id, 99999);

    expect(result).toEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });
  });

  test('error: mission ID does not refer to a space mission that this user owns', () => {
    const userA = adminAuthRegister('a@gmail.com', 'Password123!', 'User', 'AA') as LoginResponse;
    const userB = adminAuthRegister('b@gmail.com', 'Password123!', 'User', 'BB') as LoginResponse;
    expect(userA).toHaveProperty('controlUserSessionId');
    expect(userB).toHaveProperty('controlUserSessionId');
    const idA = getUserId(userA.controlUserSessionId) as number;
    const idB = getUserId(userB.controlUserSessionId) as number;

    const missionA = adminMissionCreate(idA, 'Mission A', '...', 'Mars') as MissionIdResponse;

    const result = adminMissionRemove(idB, missionA.missionId);

    expect(result).toEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });

    const listA = adminMissionList(idA) as MissionListResponse;
    expect(listA.missions).toHaveLength(1);
  });

  test('success: successfully removes own mission', () => {
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Kirk') as LoginResponse;
    expect(user).toHaveProperty('controlUserSessionId');

    const id = getUserId(user.controlUserSessionId) as number;

    const mission = adminMissionCreate(id, 'Mars Mission', '...', 'Mars') as MissionIdResponse;
    const result = adminMissionRemove(id, mission.missionId);
    expect(result).toEqual({});

    const list = adminMissionList(id) as MissionListResponse;
    expect(list.missions).toHaveLength(0);
  });
});
