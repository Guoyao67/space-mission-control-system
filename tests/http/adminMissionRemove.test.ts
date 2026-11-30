import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminMissionRemoveRequest,
  adminMissionInfoRequest,
  adminAstronautCreateRequest,
  adminAstronautAssignAstronautRequest
} from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('HTTP DELETE /v1/admin/mission/{missionid}', () => {
  let sessionRes1: any;
  let sessionRes2: any;
  let missionRes: any;

  beforeEach(() => {
    clearRequest();
    const resReg1 = adminAuthRegisterRequest(sampleData.controlUsers[0].email, sampleData.controlUsers[0].password, sampleData.controlUsers[0].nameFirst, sampleData.controlUsers[0].nameLast);
    sessionRes1 = JSON.parse(resReg1.body.toString());
    
    const resMis = adminMissionCreateRequest(sessionRes1.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
    missionRes = JSON.parse(resMis.body.toString());

    const resReg2 = adminAuthRegisterRequest(sampleData.controlUsers[1].email, sampleData.controlUsers[1].password, sampleData.controlUsers[1].nameFirst, sampleData.controlUsers[1].nameLast);
    sessionRes2 = JSON.parse(resReg2.body.toString());
  });

  describe('Success Tests', () => {
    test('Successfully removes mission and returns empty object', () => {
      const removeRes = adminMissionRemoveRequest(sessionRes1.controlUserSessionId, missionRes.missionId);
      expect(removeRes.statusCode).toBe(200);
      expect(JSON.parse(removeRes.body.toString())).toStrictEqual({});

      
      const infoRes = adminMissionInfoRequest(sessionRes1.controlUserSessionId, missionRes.missionId);
      expect(infoRes.statusCode).toBe(403);
    });
  });

  describe('Expected Errors', () => {
    test('Invalid sessionId (401)', () => {
      const removeRes = adminMissionRemoveRequest(invalidData.invalidSessionId, missionRes.missionId);
      expect(removeRes.statusCode).toBe(401);
      expect(JSON.parse(removeRes.body.toString())).toHaveProperty('error');
    });

    test('MissionId does not exist (403)', () => {
      const removeRes = adminMissionRemoveRequest(sessionRes1.controlUserSessionId, invalidData.invalidId);
      expect(removeRes.statusCode).toBe(403);
      expect(JSON.parse(removeRes.body.toString())).toHaveProperty('error');
    });

    test('Mission is not owned by this user (403)', () => {
      
      const removeRes = adminMissionRemoveRequest(sessionRes2.controlUserSessionId, missionRes.missionId);
      expect(removeRes.statusCode).toBe(403);
      expect(JSON.parse(removeRes.body.toString())).toHaveProperty('error');
    });

    test('Cannot delete mission with assigned astronaut (400)', () => {
      const astroRes = adminAstronautCreateRequest(
        sessionRes1.controlUserSessionId,
        sampleData.astronauts[0].nameFirst,
        sampleData.astronauts[0].nameLast,
        sampleData.astronauts[0].rank,
        sampleData.astronauts[0].age,
        sampleData.astronauts[0].weight,
        sampleData.astronauts[0].height
      );
      expect(astroRes.statusCode).toBe(200);
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const assignRes = adminAstronautAssignAstronautRequest(
        sessionRes1.controlUserSessionId,
        missionRes.missionId,
        astronautId
      );
      expect(assignRes.statusCode).toBe(200);

      const removeRes = adminMissionRemoveRequest(sessionRes1.controlUserSessionId, missionRes.missionId);
      expect(removeRes.statusCode).toBe(400);
      expect(JSON.parse(removeRes.body.toString())).toHaveProperty('error');
    });
  });
});