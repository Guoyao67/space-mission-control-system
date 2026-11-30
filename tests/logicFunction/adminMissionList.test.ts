
import { adminAuthRegister  } from '../../src/auth';
import { getUserId } from '../../src/helperFunction';
import { adminMissionList, adminMissionCreate } from '../../src/mission';
import { clear } from '../../src/other';
import { LoginResponse, MissionIdResponse, MissionListResponse } from './../../src/type';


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
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Test') as LoginResponse;
    const userId = getUserId(user.controlUserSessionId) as number;
    const result = adminMissionList(userId);
    expect(result).toEqual({ missions: [] });
  });
  test('valid controlUserId with missions', () => {
    const user = adminAuthRegister('test@gmail.com', 'Password123!', 'James', 'Test') as LoginResponse;
    const userId = getUserId(user.controlUserSessionId) as number;
    const mission1 = adminMissionCreate(userId, 'Mission 1', 'Description 1', '2024-12-31') as MissionIdResponse;
    const mission2 = adminMissionCreate(userId, 'Mission 2', 'Description 2', '2025-01-31') as MissionIdResponse;
    const result = adminMissionList(userId);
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
    const user1 = adminAuthRegister('user1@gmail.com', 'Password123!', 'User', 'One') as LoginResponse;
    const user2 = adminAuthRegister('user2@gmail.com', 'Password123!', 'User', 'Two') as LoginResponse;
    const userId1 = getUserId(user1.controlUserSessionId) as number;
    const userId2 = getUserId(user2.controlUserSessionId) as number;

    const mission1 = adminMissionCreate(userId1, 'Mission 1', 'Description 1', '2024-12-31') as MissionIdResponse;
    const mission2 = adminMissionCreate(userId2, 'Mission 2', 'Description 2', '2025-01-31') as MissionIdResponse;

    const result1 = adminMissionList(userId1) as MissionListResponse;
    const result2 = adminMissionList(userId2) as MissionListResponse;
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
