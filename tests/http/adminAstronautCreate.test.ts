import { clearRequest, adminAuthRegisterRequest, adminAstronautCreateRequest, adminAuthLoginRequest } from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('HTTP POST /v1/admin/astronaut', () => {
  let controlUserSessionId: string;
  let astro: typeof sampleData.astronauts[0];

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

    astro = sampleData.astronauts[0];
  });

  describe('success cases', () => {
    test('correct output - Successfully creates an astronaut', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(200);
      expect(JSON.parse(result.body.toString())).toHaveProperty('astronautId');
    });
  });

  describe('error cases', () => {
    test('Invalid sessionId (401)', () => {
      const result = adminAstronautCreateRequest(
        invalidData.invalidSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );
      expect(result.statusCode).toBe(401);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('invalid first name', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        invalidData.nameNumber,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('first name too long', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        invalidData.nameLong,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('first name too short', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        invalidData.nameShort,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('invalid last name', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        invalidData.nameNumber,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('last name too long', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        invalidData.nameLong,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('last name too short', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        invalidData.nameShort,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('rank too short', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        invalidData.rankShort,
        astro.age,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('age too low', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        invalidData.ageLow,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('age too high', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        invalidData.ageHigh,
        astro.weight,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('weight too high', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        invalidData.weightHigh,
        astro.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('height too low', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        invalidData.heighLow
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('height too high', () => {
      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        invalidData.heightHigh
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('duplicate first name and last name', () => {
      const astro2 = sampleData.astronauts[1];

      adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro.rank,
        astro.age,
        astro.weight,
        astro.height
      );

      const result = adminAstronautCreateRequest(
        controlUserSessionId,
        astro.nameFirst,
        astro.nameLast,
        astro2.rank,
        astro2.age,
        astro2.weight,
        astro2.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });
  });
});
