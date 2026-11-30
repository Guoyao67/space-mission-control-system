import { adminAstronautAssignAstronaut, adminAstronautCreate } from '../../src/astronaut';
import { adminAuthRegister } from '../../src/auth';
import { adminMissionCreate } from '../../src/mission';
import { errorCategories } from '../../src/dataStore';
import { getUserId } from '../../src/helperFunction';
import { clear } from '../../src/other';

describe('adminAstronautAssignAstronaut', () => {
  beforeEach(() => {
    clear();
  });

  describe('success cases', () => {
    test('assigns an astronaut to a mission successfully', () => {
      const reg = adminAuthRegister('huguoyao@qq.com', 'Hgy112233', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const missionRes = adminMissionCreate(controlUserId, 'Missionname1', 'Description', 'Target');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      const astroRes = adminAstronautCreate(controlUserId, 'Guoyao', 'hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const result = adminAstronautAssignAstronaut(controlUserId, missionId, astronautId);
      expect(result).toStrictEqual({});
    });
  });

  describe('error cases', () => {
    test('returns error when astronaut already has an assigned mission', () => {
      const reg = adminAuthRegister('huguoyao@qq.com', 'Hgy112233', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const missionARes = adminMissionCreate(controlUserId, 'MissionA', 'DescA', 'TargetA');
      expect(missionARes).toHaveProperty('missionId');
      const missionAId = (missionARes as any).missionId;

      const missionBRes = adminMissionCreate(controlUserId, 'MissionB', 'DescB', 'TargetB');
      expect(missionBRes).toHaveProperty('missionId');
      const missionBId = (missionBRes as any).missionId;

      const astroRes = adminAstronautCreate(controlUserId, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const firstAssign = adminAstronautAssignAstronaut(controlUserId, missionAId, astronautId);
      expect(firstAssign).toStrictEqual({});

      const secondAssign = adminAstronautAssignAstronaut(controlUserId, missionBId, astronautId);
      expect(secondAssign).toMatchObject({error: expect.any(String), errorCategory: errorCategories.BAD_INPUT});
    });

    test('returns error when astronaut is already assigned to this mission', () => {
      const reg = adminAuthRegister('huguoyao@qq.com', 'Hgy112233', 'Guoyao', 'Hu');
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

      const firstAssign = adminAstronautAssignAstronaut(controlUserId, missionId, astronautId);
      expect(firstAssign).toStrictEqual({});

      const secondAssign = adminAstronautAssignAstronaut(controlUserId, missionId, astronautId);
      expect(secondAssign).toMatchObject({error: expect.any(String), errorCategory: errorCategories.BAD_INPUT});
    });

    test('returns error when astronautId does not exist', () => {
      const reg = adminAuthRegister('huguoyao@qq.com', 'Hgy112233', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const missionRes = adminMissionCreate(controlUserId, 'MissionA', 'DescA', 'TargetA');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      const result = adminAstronautAssignAstronaut(controlUserId, missionId, 999);
      expect(result).toMatchObject({error: expect.any(String), errorCategory: errorCategories.BAD_INPUT});
    });  

    test('returns error when missionId is invalid', () => {
      const reg = adminAuthRegister('huguoyao@qq.com', 'Hgy112233', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const controlUserId = userId as number;

      const astroRes = adminAstronautCreate(controlUserId, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const result = adminAstronautAssignAstronaut(controlUserId, 999, astronautId);
      expect(result).toMatchObject({error: expect.any(String), errorCategory: errorCategories.INACCESSIBLE_VALUE});
    });
    
    test('returns error when controlUserId is invalid', () => {
      const reg = adminAuthRegister('huguoyao@qq.com', 'Hgy112233', 'Guoyao', 'Hu');
      expect(reg).toHaveProperty('controlUserSessionId');
      const sessionId = (reg as any).controlUserSessionId;

      const userId = getUserId(sessionId);
      expect(typeof userId).toBe('number');
      const realControlUserId = userId as number;

      const missionRes = adminMissionCreate(realControlUserId, 'MissionA', 'DescA', 'TargetA');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      const astroRes = adminAstronautCreate(realControlUserId, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      const result = adminAstronautAssignAstronaut(999, missionId, astronautId);
      expect(result).toMatchObject({error: expect.any(String), errorCategory: errorCategories.INVALID_CREDENTIALS});
    });

    test('returns error when astronaut does not belong to this control user', () => {
      const regA = adminAuthRegister('huguoyao11@qq.com', 'Hgy112233', 'Guoyao', 'Hu');
      expect(regA).toHaveProperty('controlUserSessionId');
      const sessionIdA = (regA as any).controlUserSessionId;

      const userIdA = getUserId(sessionIdA);
      expect(typeof userIdA).toBe('number');
      const controlUserIdA = userIdA as number;

      const regB = adminAuthRegister('huguoyao22@qq.com', 'Hgy556677', 'Guoyao', 'Hu');
      expect(regB).toHaveProperty('controlUserSessionId');
      const sessionIdB = (regB as any).controlUserSessionId;

      const userIdB = getUserId(sessionIdB);
      expect(typeof userIdB).toBe('number');
      const controlUserIdB = userIdB as number;

      // mission belongs to user A
      const missionRes = adminMissionCreate(controlUserIdA, 'MissionA', 'DescA', 'TargetA');
      expect(missionRes).toHaveProperty('missionId');
      const missionId = (missionRes as any).missionId;

      // astronaut belongs to user B
      const astroRes = adminAstronautCreate(controlUserIdB, 'Guoyao', 'Hu', 'Expert', 20, 70, 170);
      expect(astroRes).toHaveProperty('astronautId');
      const astronautId = (astroRes as any).astronautId;

      // try assigning B's astronaut using A's controlUserId -> error
      const result = adminAstronautAssignAstronaut(controlUserIdA, missionId, astronautId);
      expect(result).toMatchObject({error: expect.any(String), errorCategory: errorCategories.INACCESSIBLE_VALUE});
    });
  });
});