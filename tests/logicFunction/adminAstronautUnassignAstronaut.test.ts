import { adminAstronautAssignAstronaut, adminAstronautCreate, adminAstronautUnassignAstronaut } from '../../src/astronaut';
import { adminAuthRegister } from '../../src/auth';
import { adminMissionCreate } from '../../src/mission';
import { clear } from '../../src/other';
import { getUserId } from '../../src/helperFunction';
import { errorCategories } from '../../src/dataStore';

describe('adminAstronautUnassignAstronaut', () => {
  beforeEach(() => {
    clear();
  });

  describe('success cases', () => {
    test('unassigns an astronaut from a mission successfully', () => {
      const reg = adminAuthRegister('unassign@test.com', 'Password1', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const missionRes = adminMissionCreate(controlUserId, 'MissionA', 'DescA', 'TargetA');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      const astroRes = adminAstronautCreate(controlUserId, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const assignRes = adminAstronautAssignAstronaut(controlUserId, missionId, astronautId);
      expect(assignRes).toStrictEqual({});

      const unassignRes = adminAstronautUnassignAstronaut(controlUserId, missionId, astronautId);
      expect(unassignRes).toStrictEqual({});

      const assignAgainRes = adminAstronautAssignAstronaut(controlUserId, missionId, astronautId);
      expect(assignAgainRes).toStrictEqual({});
    });
  });

  describe('error cases', () => {
    test('returns error when controlUserId is invalid', () => {
      const reg = adminAuthRegister('unassign_invalid_user@test.com', 'Password1', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId) as number;
      expect(typeof userId).toBe('number');
      const realUserId = userId as number;

      const missionRes = adminMissionCreate(realUserId, 'MissionA', 'DescA', 'TargetA');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      const astroRes = adminAstronautCreate(realUserId, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const result = adminAstronautUnassignAstronaut(999, missionId, astronautId);
      expect(result).toMatchObject({ error: expect.any(String), errorCategory: errorCategories.INVALID_CREDENTIALS });
    });

    test('returns error when astronautId does not exist', () => {
      const reg = adminAuthRegister('unassign2@test.com', 'Password1', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const missionRes = adminMissionCreate(controlUserId, 'MissionX', 'DescX', 'TargetX');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      const result = adminAstronautUnassignAstronaut(controlUserId, missionId, 999);
      expect(result).toMatchObject({ error: expect.any(String), errorCategory: errorCategories.BAD_INPUT });
    });

    test('returns error when missionId does not exist', () => {
      const reg = adminAuthRegister('unassign3@test.com', 'Password1', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const astroRes = adminAstronautCreate(controlUserId, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const result = adminAstronautUnassignAstronaut(controlUserId, 999, astronautId);
      expect(result).toMatchObject({ error: expect.any(String), errorCategory: errorCategories.INACCESSIBLE_VALUE });
    });

    test('returns error when astronaut is not assigned to this mission', () => {
      const reg = adminAuthRegister('unassign4@test.com', 'Password1', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const missionRes = adminMissionCreate(controlUserId, 'MissionY', 'DescY', 'TargetY');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      const astroRes = adminAstronautCreate(controlUserId, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

     // no assign here -> unassign should fail
     const result = adminAstronautUnassignAstronaut(controlUserId, missionId, astronautId);
     expect(result).toMatchObject({ error: expect.any(String), errorCategory: errorCategories.BAD_INPUT});
    });

    test('returns error when astronaut does not belong to this control user', () => {
      const regA = adminAuthRegister('ua@test.com', 'Password1', 'Guoyao', 'Hu');
      expect(regA).toHaveProperty('controlUserSessionId');
      const sessionIdA = (regA as any).controlUserSessionId;

      const userIdA = getUserId(sessionIdA);
      expect(typeof userIdA).toBe('number');
      const controlUserIdA = userIdA as number;

      const regB = adminAuthRegister('ub@test.com', 'Password1', 'Guoyao', 'Hu');
      expect(regB).toHaveProperty('controlUserSessionId');
      const sessionIdB = (regB as any).controlUserSessionId;

      const userIdB = getUserId(sessionIdB);
      expect(typeof userIdB).toBe('number');
      const controlUserIdB = userIdB as number;

      // mission belongs to user A
      const missionRes = adminMissionCreate(controlUserIdA, 'MissionZ', 'DescZ', 'TargetZ');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      // astronaut belongs to user B
      const astroRes = adminAstronautCreate(controlUserIdB, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const result = adminAstronautUnassignAstronaut(controlUserIdA, missionId, astronautId);
      expect(result).toMatchObject({ error: expect.any(String), errorCategory: errorCategories.INACCESSIBLE_VALUE });
    });
  });
});