import { clearRequest, adminAuthRegisterRequest, adminAuthLoginRequest, adminAstronautRemoveRequest, adminAstronautCreateRequest, adminMissionCreateRequest, adminAstronautAssignAstronautRequest } from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('DELETE /v1/admin/astronaut/:astronautid', () => {
  let controlUserSessionId: string;
  let astronautId: number;

  beforeEach(() => {
    clearRequest();

    const user = sampleData.controlUsers[0];
    
    adminAuthRegisterRequest(
      user.email,
      user.password,
      user.nameFirst,
      user.nameLast
    );
    
    const loginResult = adminAuthLoginRequest(
      user.email,
      user.password
    );
    
    controlUserSessionId = JSON.parse(loginResult.body.toString()).controlUserSessionId;
    const astro = sampleData.astronauts[0];
    const astroResult = adminAstronautCreateRequest(
      controlUserSessionId,
      astro.nameFirst,
      astro.nameLast,
      astro.rank,
      astro.age,
      astro.weight,
      astro.height
    );
    astronautId = JSON.parse(astroResult.body.toString()).astronautId;
  });

  describe('success cases', () => {
    test('successfully removed', () => {
      const result = adminAstronautRemoveRequest(
        controlUserSessionId,
        astronautId
      );

      expect(result.statusCode).toStrictEqual(200);
      expect(JSON.parse(result.body.toString())).toStrictEqual({});
    });

    test('successfully modify datastore', () => {
      adminAstronautRemoveRequest(controlUserSessionId, astronautId);

      const poolResult = adminAstronautRemoveRequest(controlUserSessionId, astronautId);
      expect(poolResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(poolResult.body.toString())).toHaveProperty('error');
    });
  });

  describe('error cases', () => {
    test('invalid controlUserSessionId', () => {
      const result = adminAstronautRemoveRequest(invalidData.invalidSessionId, astronautId);

      expect(result.statusCode).toStrictEqual(401);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('invalid astronautId', () => {
      const result = adminAstronautRemoveRequest(controlUserSessionId, invalidData.invalidId);

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('fail to delete astronaut with assigned mission', () => {
      const mission = sampleData.missions[0];

      const missionResult = adminMissionCreateRequest(controlUserSessionId, mission.name, mission.description, mission.target);
      
      const missionId = JSON.parse(missionResult.body.toString()).missionId;

      adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);

      const result = adminAstronautRemoveRequest(controlUserSessionId, astronautId);
      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });
  });
});