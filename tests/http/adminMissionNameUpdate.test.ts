import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminMissionInfoRequest,
  adminMissionNameUpdateRequest
} from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('HTTP PUT /v1/admin/mission/{missionid}/name', () => {
  let sessionRes1: any;
  let sessionRes2: any;
  let missionRes1: any;
  let missionRes2: any;

  beforeEach(() => {
    clearRequest();

    const resReg1 = adminAuthRegisterRequest(
      sampleData.controlUsers[0].email,
      sampleData.controlUsers[0].password,
      sampleData.controlUsers[0].nameFirst,
      sampleData.controlUsers[0].nameLast
    );
    sessionRes1 = JSON.parse(resReg1.body.toString());

    const resMis1 = adminMissionCreateRequest(
      sessionRes1.controlUserSessionId,
      sampleData.missions[0].name,
      sampleData.missions[0].description,
      sampleData.missions[0].target
    );
    missionRes1 = JSON.parse(resMis1.body.toString());

    const resMis2 = adminMissionCreateRequest(
      sessionRes1.controlUserSessionId,
      sampleData.missions[1].name,
      sampleData.missions[1].description,
      sampleData.missions[1].target
    );
    missionRes2 = JSON.parse(resMis2.body.toString());

    const resReg2 = adminAuthRegisterRequest(
      sampleData.controlUsers[1].email,
      sampleData.controlUsers[1].password,
      sampleData.controlUsers[1].nameFirst,
      sampleData.controlUsers[1].nameLast
    );
    sessionRes2 = JSON.parse(resReg2.body.toString());
  });

  describe('Success Tests', () => {
    test('Successfully updates mission name and returns empty object', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        sampleData.repeat.newMis
      );

      expect(updateRes.statusCode).toBe(200);
      expect(JSON.parse(updateRes.body.toString())).toStrictEqual({});

      const infoRes = adminMissionInfoRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId
      );

      expect(infoRes.statusCode).toBe(200);
      expect(JSON.parse(infoRes.body.toString())).toMatchObject({
        missionId: missionRes1.missionId,
        name: sampleData.repeat.newMis
      });
    });

    test('Updating to same current name is allowed', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        sampleData.missions[0].name
      );

      expect(updateRes.statusCode).toBe(200);
      expect(JSON.parse(updateRes.body.toString())).toStrictEqual({});
    });
  });

  describe('Expected Errors', () => {
    test('Invalid sessionId (401)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        invalidData.invalidSessionId,
        missionRes1.missionId,
        sampleData.repeat.newMis
      );

      expect(updateRes.statusCode).toBe(401);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });

    test('MissionId does not exist (403)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        invalidData.invalidId,
        sampleData.repeat.newMis
      );
      expect(updateRes.statusCode).toBe(403);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });

    test('Mission is not owned by this user (403)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes2.controlUserSessionId,
        missionRes1.missionId,
        sampleData.repeat.newMis
      );

      expect(updateRes.statusCode).toBe(403);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });

    test('Name contains invalid characters (400)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        invalidData.missionInvalid
      );

      expect(updateRes.statusCode).toBe(400);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });

    test('Name is too short (400)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        invalidData.missionNameShort
      );

      expect(updateRes.statusCode).toBe(400);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });

    test('Name is empty string (400)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        ''
      );

      expect(updateRes.statusCode).toBe(400);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });

    test('Name must be string (400)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        123 as unknown as string
      );

      expect(updateRes.statusCode).toBe(400);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });

    test('Name already used by same user for another mission (400)', () => {
      const updateRes = adminMissionNameUpdateRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        sampleData.missions[1].name
      );

      expect(updateRes.statusCode).toBe(400);
      expect(JSON.parse(updateRes.body.toString())).toHaveProperty('error');
    });
  });
});