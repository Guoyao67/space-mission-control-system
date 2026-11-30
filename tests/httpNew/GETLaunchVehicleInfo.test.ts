import { clearRequest,
  adminAuthRegisterRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchVehicleInfoRequest
} from './requestHelpers';

import {
  sampleUser1,
  sampleLaunchVehicle1
} from './sampleTestData';

describe('GET /v1/admin/launchvehicle/:launchVehicleId', () => {

  let controlUserSessionId: string;
  let launchVehicleId: number;

  beforeEach(() => {
    clearRequest();

    const authRes = adminAuthRegisterRequest(
      sampleUser1.email,
      sampleUser1.password,
      sampleUser1.nameFirst,
      sampleUser1.nameLast
    );

    const authBody = JSON.parse(authRes.body.toString());
    controlUserSessionId = authBody.controlUserSessionId;

    const lvRes = adminLaunchVehicleCreateRequest(
      controlUserSessionId,
      sampleLaunchVehicle1.name,
      sampleLaunchVehicle1.description,
      sampleLaunchVehicle1.maxCrewWeight,
      sampleLaunchVehicle1.maxPayloadWeight,
      sampleLaunchVehicle1.launchVehicleWeight,
      sampleLaunchVehicle1.thrustCapacity,
      sampleLaunchVehicle1.maneuveringFuel
    );

    const lvBody = JSON.parse(lvRes.body.toString());
    launchVehicleId = lvBody.launchVehicleId;
  });

  describe('Success Tests', () => {

    test('returns correct launch vehicle info', () => {
      const res = adminLaunchVehicleInfoRequest(
        controlUserSessionId,
        launchVehicleId
      );

      const body = JSON.parse(res.body.toString());

      expect(res.statusCode).toBe(200);
      expect(body.launchVehicleId).toBe(launchVehicleId);
      expect(body.name).toBe(sampleLaunchVehicle1.name);
      expect(body.retired).toBe(false);
    });
  });

  describe('Error Tests', () => {

    test('invalid controlUserSessionId returns 401', () => {
      const res = adminLaunchVehicleInfoRequest(
        'invalidSession',
        launchVehicleId
      );

      expect(res.statusCode).toBe(401);
    });

    test('empty controlUserSessionId returns 401', () => {
      const res = adminLaunchVehicleInfoRequest(
        '',
        launchVehicleId
      );

      expect(res.statusCode).toBe(401);
    });

    test('invalid launchVehicleId returns 400', () => {
      const res = adminLaunchVehicleInfoRequest(
        controlUserSessionId,
        999
      );

      expect(res.statusCode).toBe(400);
    });

    test('negative launchVehicleId returns 400', () => {
      const res = adminLaunchVehicleInfoRequest(
        controlUserSessionId,
        -1
      );

      expect(res.statusCode).toBe(400);
    });

  });

});
