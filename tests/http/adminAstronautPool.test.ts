import { clearRequest, adminAuthRegisterRequest, adminAuthLoginRequest, adminAstronautPoolRequest, adminAstronautCreateRequest, adminMissionCreateRequest, adminAstronautAssignAstronautRequest } from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('GET /v1/admin/astronaut/pool', () => {
  let controlUserSessionId: string;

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
  });

  describe('success cases', () => {
    test('return empty pool while no astronauts added', () => {
      const result = adminAstronautPoolRequest(controlUserSessionId);
      expect(result.statusCode).toStrictEqual(200);

      const pool = JSON.parse(result.body.toString()).astronauts;
      expect(Array.isArray(pool)).toBe(true);
      expect(pool.length).toBe(0); 
    });

    test('successfully pool astronaut list - single astronaut', () => {
      const astro = sampleData.astronauts[0];

      adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      const result = adminAstronautPoolRequest(controlUserSessionId);
      expect(result.statusCode).toStrictEqual(200);

      const pool = JSON.parse(result.body.toString()).astronauts;
      expect(pool.length).toBe(1);
      expect(pool[0]).toStrictEqual({
        astronautId: expect.any(Number),
        designation: `${astro.rank} ${astro.nameFirst} ${astro.nameLast}`,
        assigned: false
      });
    });

    test('successfully pool astronaut list - two astronauts', () => {
      const astro1 = sampleData.astronauts[0];
      const astro2 = sampleData.astronauts[1];

      adminAstronautCreateRequest(
        controlUserSessionId,
        astro1.nameFirst,
        astro1.nameLast,
        astro1.rank,
        astro1.age,
        astro1.weight,
        astro1.height
      );

      adminAstronautCreateRequest(
        controlUserSessionId,
        astro2.nameFirst,
        astro2.nameLast,
        astro2.rank,
        astro2.age,
        astro2.weight,
        astro2.height
      );

      const result = adminAstronautPoolRequest(controlUserSessionId);
      expect(result.statusCode).toStrictEqual(200);

      const pool = JSON.parse(result.body.toString()).astronauts;
      expect(pool.length).toBe(2);
      expect(pool[0].designation).toBe(`${astro1.rank} ${astro1.nameFirst} ${astro1.nameLast}`);
      expect(pool[1].designation).toBe(`${astro2.rank} ${astro2.nameFirst} ${astro2.nameLast}`);
    });

    test('successfully pool astronaut list - single astronaut with assigned mission', () => {
      const astro = sampleData.astronauts[0];
      const mission = sampleData.missions[0];

      const astroResult = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      const astronautId = JSON.parse(astroResult.body.toString()).astronautId;

      const missionResult = adminMissionCreateRequest(
        controlUserSessionId,
        mission.name,
        mission.description,
        mission.target
      );

      const missionId = JSON.parse(missionResult.body.toString()).missionId;

      adminAstronautAssignAstronautRequest(
        controlUserSessionId,
        missionId,
        astronautId
      );

      const result = adminAstronautPoolRequest(controlUserSessionId);
      expect(result.statusCode).toStrictEqual(200);

      const pool = JSON.parse(result.body.toString()).astronauts;
      expect(pool.length).toBe(1);
      expect(pool[0]).toStrictEqual({
        astronautId: astronautId,
        designation: `${astro.rank} ${astro.nameFirst} ${astro.nameLast}`,
        assigned: true
      });
    });
  });

  describe('error cases', () => {
    test('invalid controlUserSessionId', () => {
      const result = adminAstronautPoolRequest(invalidData.invalidSessionId);
      expect(result.statusCode).toStrictEqual(401);

      const body = JSON.parse(result.body.toString());
      expect(body).toHaveProperty('error');
    });
  });
});
