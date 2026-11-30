import { clearRequest, adminAuthRegisterRequest, adminAuthLoginRequest, adminAstronautCreateRequest, adminAstronautInfoRequest, adminMissionCreateRequest, adminAstronautAssignAstronautRequest } from "./requestHelpers";
import { invalidData, sampleData } from "./sampleData";

describe('GET /v1/admin/astronaut/:astronautid', () => {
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
    test('returns correct astronaut info with no assigned mission', () => {
      const result = adminAstronautInfoRequest(controlUserSessionId, astronautId);
      expect(result.statusCode).toStrictEqual(200);

      const astro = sampleData.astronauts[0];
      const body = JSON.parse(result.body.toString());

      expect(body).toStrictEqual({
        astronautId: astronautId,
        designation: `${astro.rank} ${astro.nameFirst} ${astro.nameLast}`,
        timeAdded: expect.any(Number),
        timeLastEdited: expect.any(Number),
        age: astro.age,
        weight: astro.weight,
        height: astro.height,
        assignedMission: null
      });
    });

    test('returns correct astronaut info with assigned mission', () => {
      const mission = sampleData.missions[0];
      const missionResult = adminMissionCreateRequest(
        controlUserSessionId,
        mission.name,
        mission.description,
        mission.target
      );

      const missionId = JSON.parse(missionResult.body.toString()).missionId;

      const assignResult = adminAstronautAssignAstronautRequest(
        controlUserSessionId,
        missionId,
        astronautId
      );

      const result = adminAstronautInfoRequest(controlUserSessionId, astronautId);
      expect(result.statusCode).toStrictEqual(200);

      const body = JSON.parse(result.body.toString());
      expect(body.assignedMission).toStrictEqual({
        missionId: missionId,
        objective: `[${mission.target}] ${mission.name}`
      });
    });
  });

  describe('error cases', () => {
    test('invalid controlUserSessionId', () => {
      const result = adminAstronautInfoRequest(invalidData.invalidSessionId, astronautId);
      expect(result.statusCode).toStrictEqual(401);

      const body = JSON.parse(result.body.toString());
      expect(body).toHaveProperty('error');
    });

    test('invalid astronautId', () => {
      const result = adminAstronautInfoRequest(controlUserSessionId, invalidData.invalidId);
      expect(result.statusCode).toStrictEqual(400);

      const body = JSON.parse(result.body.toString());
      expect(body).toHaveProperty('error');
    });

    test('astronaut belongs to a different user', () => {
      const user2 = sampleData.controlUsers[1];

      adminAuthRegisterRequest(
        user2.email,
        user2.password,
        user2.nameFirst,
        user2.nameLast
      );

      const loginResult2 = adminAuthLoginRequest(user2.email, user2.password);
      const sessionId2 = JSON.parse(loginResult2.body.toString()).controlUserSessionId;

      const result = adminAstronautInfoRequest(sessionId2, astronautId);
      expect(result.statusCode).toStrictEqual(403);

      const body = JSON.parse(result.body.toString());
      expect(body).toHaveProperty('error');
    });
  });
});
