
import { adminAuthRegister } from '../auth.js';

import { adminMissionList, adminMissionCreate } from '../mission.js';

import { getData } from '../dataStore.js';
import { errorCategories } from '../testSamples.js';
import { testData } from './testSampleData.js';
import { clear } from '../other.js';

describe('adminMissionList test', () => {
  beforeEach(() => {
    clear();
  });
  test('invalid controlUserId', () => {
    const result = adminMissionList(9999);
    expect(result).toEqual({
      error: expect.any(String),
      errorCategory: 'INVALID_CREDENTIALS'
    });
  });
  test('valid controlUserId with no missions', () => {
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Test');
    const result = adminMissionList(user.controlUserId);
    expect(result).toEqual({ missions: [] });
  });
  test('valid controlUserId with missions', () => {
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Test');
    const mission1 = adminMissionCreate(user.controlUserId, 'Mission 1', 'Description 1', '2024-12-31');
    const mission2 = adminMissionCreate(user.controlUserId, 'Mission 2', 'Description 2', '2025-01-31');
    const result = adminMissionList(user.controlUserId);
    expect(result).toEqual({
      missions: [
        {
          missionId: mission1.missionId,
          name: 'Mission 1'
        },
        {
          missionId: mission2.missionId,
          name: 'Mission 2'
        }
      ]

    });
  });
  test('only returns mission owned by current user', () => {
    const user1 = adminAuthRegister('user1@gmail.com', 'Password123!', 'User', 'One');
    const user2 = adminAuthRegister('user2@gmail.com', 'Password123!', 'User', 'Two');

    const mission1 = adminMissionCreate(user1.controlUserId, 'Mission 1', 'Description 1', '2024-12-31');
    const mission2 = adminMissionCreate(user2.controlUserId, 'Mission 2', 'Description 2', '2025-01-31');

    const result1 = adminMissionList(user1.controlUserId);
    const result2 = adminMissionList(user2.controlUserId);
    expect(result1).toEqual({
      missions: [
        {
          missionId: mission1.missionId, name: 'Mission 1'
        }
      ]
    });
    expect(result1.missions).toHaveLength(1);
  });
});
