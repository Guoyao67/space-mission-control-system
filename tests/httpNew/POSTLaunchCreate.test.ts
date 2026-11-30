import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchVehicleRetireRequest,
  adminLaunchCreateRequest,
} from './requestHelpers';

import {
  sampleUser1,
  sampleUser2,
  sampleMission1,
  sampleLaunchVehicle1,
  sampleLaunch1,
  invalidData
} from './sampleTestData';

let sessionId1: string;
let missionId1: number;
let launchVehicleId1: number;

beforeEach(() => {
  clearRequest();

  const registerRes = adminAuthRegisterRequest(
    sampleUser1.email,
    sampleUser1.password,
    sampleUser1.nameFirst,
    sampleUser1.nameLast
  );
  sessionId1 = JSON.parse(registerRes.body.toString()).controlUserSessionId;

  const missionRes = adminMissionCreateRequest(
    sessionId1,
    sampleMission1.name,
    sampleMission1.description,
    sampleMission1.target
  );
  missionId1 = JSON.parse(missionRes.body.toString()).missionId;

  const lvRes = adminLaunchVehicleCreateRequest(
    sessionId1,
    sampleLaunchVehicle1.name,
    sampleLaunchVehicle1.description,
    sampleLaunchVehicle1.maxCrewWeight,
    sampleLaunchVehicle1.maxPayloadWeight,
    sampleLaunchVehicle1.launchVehicleWeight,
    sampleLaunchVehicle1.thrustCapacity,
    sampleLaunchVehicle1.maneuveringFuel
  );
  launchVehicleId1 = JSON.parse(lvRes.body.toString()).launchVehicleId;
});

describe('POST LaunchCreate', () => {
  describe('Expected Error Tests', () => {
    test('Invalid controlUserSessionId returns 401', () => {
      const res = adminLaunchCreateRequest(invalidData.invalidSessionId, missionId1, {...sampleLaunch1, launchVehicleId: launchVehicleId1,});

      expect(res.statusCode).toBe(401);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Invalid missionId returns 403', () => {
      const res = adminLaunchCreateRequest(sessionId1, 999999, {...sampleLaunch1, launchVehicleId: launchVehicleId1,});

      expect(res.statusCode).toBe(403);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Mission not owned by current user returns 403', () => {
      const registerRes2 = adminAuthRegisterRequest(
        sampleUser2.email,
        sampleUser2.password,
        sampleUser2.nameFirst,
        sampleUser2.nameLast
      );
      const sessionId2 = JSON.parse(registerRes2.body.toString()).controlUserSessionId;

      const res = adminLaunchCreateRequest(sessionId2, missionId1, {...sampleLaunch1, launchVehicleId: launchVehicleId1,});

      expect(res.statusCode).toBe(403);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Invalid launchVehicleId returns 400', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {...sampleLaunch1, launchVehicleId: 999999,});

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Retired launchVehicleId returns 400', () => {
      const retireRes = adminLaunchVehicleRetireRequest(sessionId1, launchVehicleId1);
      expect(retireRes.statusCode).toBe(200);

      const res = adminLaunchCreateRequest(sessionId1, missionId1, {...sampleLaunch1, launchVehicleId: launchVehicleId1,});

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Launch vehicle already in an active launch returns 400', () => {
      const firstLaunchRes = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
      });
      expect(firstLaunchRes.statusCode).toBe(200);

      const res = adminLaunchCreateRequest(sessionId1, missionId1, {...sampleLaunch1, launchVehicleId: launchVehicleId1,});

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Negative launch calculation parameter returns 400', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
        launchParameters: {...sampleLaunch1.launchParameters,targetDistance: -1,}
      });

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('fuelBurnRate greater than thrustFuel returns 400', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
        launchParameters: {
          ...sampleLaunch1.launchParameters,
          thrustFuel: 10,
          fuelBurnRate: 20,
        }
      });

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Unreachable target distance returns 400', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
        launchParameters: {
          ...sampleLaunch1.launchParameters,
          targetDistance: 999999999,
        }
      });

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Invalid payload description returns 400', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
        payload: {
          ...sampleLaunch1.payload,
          description: '',
        }
      });

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Payload weight greater than launch vehicle limit returns 400', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
        payload: {
          ...sampleLaunch1.payload,
          weight: 99999,
        }
      });

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Payload weight just above maxPayloadWeight returns 400', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
        payload: {
          ...sampleLaunch1.payload,
          weight: sampleLaunchVehicle1.maxPayloadWeight + 1,
        }
      });

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });
  });

  describe('Success Tests', () => {
    test('Correct output', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
      });

      const body = JSON.parse(res.body.toString());
      expect(res.statusCode).toBe(200);
      expect(body).toEqual({
        launchId: expect.any(Number)
      });
    });

    test('Correct datastore update', () => {
      const res = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
      });

      expect(res.statusCode).toBe(200);
      const listRes = adminLaunchCreateRequest(sessionId1, missionId1, {
        ...sampleLaunch1,
        launchVehicleId: launchVehicleId1,
      });
      expect(listRes.statusCode).toBe(400);
    });
  });
});
