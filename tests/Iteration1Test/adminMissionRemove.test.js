import { adminMissionRemove, adminMissionCreate, adminMissionList } from '../mission.js';
import { adminAuthRegister } from '../auth.js';
import { clear } from '../other.js';
import { errorCategories } from '../testSamples.js';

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
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Kirk');
    expect(user).toHaveProperty('controlUserId');

    const result = adminMissionRemove(user.controlUserId, 99999);

    expect(result).toEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });
  });

  test('error: mission ID does not refer to a space mission that this user owns', () => {
    const userA = adminAuthRegister('a@gmail.com', 'Password123!', 'User', 'AA');
    const userB = adminAuthRegister('b@gmail.com', 'Password123!', 'User', 'BB');
    expect(userA).toHaveProperty('controlUserId');
    expect(userB).toHaveProperty('controlUserId');

    const missionA = adminMissionCreate(userA.controlUserId, 'Mission A', '...', 'Mars');

    const result = adminMissionRemove(userB.controlUserId, missionA.missionId);

    expect(result).toEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });

    const listA = adminMissionList(userA.controlUserId);
    expect(listA.missions).toHaveLength(1);
  });

  test('success: successfully removes own mission', () => {
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Kirk');
    expect(user).toHaveProperty('controlUserId');
    const mission = adminMissionCreate(user.controlUserId, 'Mars Mission', '...', 'Mars');

    const result = adminMissionRemove(user.controlUserId, mission.missionId);
    expect(result).toEqual({});

    const list = adminMissionList(user.controlUserId);
    expect(list.missions).toHaveLength(0);
  });
});
