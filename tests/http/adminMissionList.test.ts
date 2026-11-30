import { clearRequest, adminAuthRegisterRequest, adminMissionCreateRequest, adminMissionListRequest } from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('HTTP GET /v1/admin/mission/list', () => {
  let sessionRes: any;

  beforeEach(() => {
    clearRequest();
    const resReg = adminAuthRegisterRequest(
      sampleData.controlUsers[0].email, 
      sampleData.controlUsers[0].password, 
      sampleData.controlUsers[0].nameFirst, 
      sampleData.controlUsers[0].nameLast
    );
    sessionRes = JSON.parse(resReg.body.toString());
  });

  describe('Success Tests', () => {
    test('Correct output - Empty list when no missions created', () => {
      const resList = adminMissionListRequest(sessionRes.controlUserSessionId);
      expect(resList.statusCode).toBe(200);
      expect(JSON.parse(resList.body.toString())).toStrictEqual({ missions: [] });
    });

    test('Correct output - List with multiple missions', () => {
      const resMis1 = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
      const mission1 = JSON.parse(resMis1.body.toString());

      const resMis2 = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].description, sampleData.missions[1].target);
      const mission2 = JSON.parse(resMis2.body.toString());

      const resList = adminMissionListRequest(sessionRes.controlUserSessionId);
      expect(resList.statusCode).toBe(200);
      
      const listBody = JSON.parse(resList.body.toString());
      expect(listBody.missions.length).toBe(2);
      expect(listBody.missions).toContainEqual({ missionId: mission1.missionId, name: sampleData.missions[0].name });
      expect(listBody.missions).toContainEqual({ missionId: mission2.missionId, name: sampleData.missions[1].name });
    });
  });

  describe('Expected Errors', () => {
    test('Invalid sessionId (401)', () => {
      const resList = adminMissionListRequest(invalidData.invalidSessionId);
      expect(resList.statusCode).toBe(401);
      expect(JSON.parse(resList.body.toString())).toHaveProperty('error');
    });
  });
});