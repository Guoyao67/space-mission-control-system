import { clearRequest, adminAuthRegisterRequest, adminAuthLoginRequest, adminAstronautCreateRequest, adminAstronautUpdateRequest } from "./requestHelpers";
import { invalidData, sampleData } from "./sampleData";

describe('PUT /v1/admin/astronaut/:astronautid', () => {
  let controlUserSessionId: string;
  let astronautId: number;
  let updated: typeof sampleData.astronauts[1];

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

    updated = sampleData.astronauts[1];
  });

  describe('success cases', () => {
    test('successfully update astronaut details', () => {
    const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(200);
      expect(JSON.parse(result.body.toString())).toStrictEqual({});
    });
  });

  describe('error cases', () => {
    test('invalid controlUserSessionId', () => {
      const result = adminAstronautUpdateRequest(
        invalidData.invalidSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(401);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('invalid astronautId', () => {
      const updated = sampleData.astronauts[1];
      
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        invalidData.invalidId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('duplicate first name and last name', () => {
      adminAstronautCreateRequest(
        controlUserSessionId,
        invalidData.nameDup,
        invalidData.nameDup2,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        invalidData.nameDup,
        invalidData.nameDup2,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('first name too short', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        invalidData.nameShort,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('first name too long', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        invalidData.nameLong,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('first name invalid characters', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        invalidData.nameNumber,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('last name too short', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        invalidData.nameShort,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('last name too long', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        invalidData.nameLong,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('last name invalid characters', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        invalidData.nameNumber,
        updated.rank,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('rank too short', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        invalidData.rankShort,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('rank too long', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        invalidData.rankLong,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('rank invalid characters', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        invalidData.rankInvalid,
        updated.age,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('age below minimum', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        invalidData.ageLow,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('age above maximum', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        invalidData.ageHigh,
        updated.weight,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('weight above maximum', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        updated.age,
        invalidData.weightHigh,
        updated.height
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('height below minimum', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        invalidData.heighLow
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });

    test('height above maximum', () => {
      const result = adminAstronautUpdateRequest(
        controlUserSessionId,
        astronautId,
        updated.nameFirst,
        updated.nameLast,
        updated.rank,
        updated.age,
        updated.weight,
        invalidData.heightHigh
      );

      expect(result.statusCode).toStrictEqual(400);
      expect(JSON.parse(result.body.toString())).toHaveProperty('error');
    });
  });
});