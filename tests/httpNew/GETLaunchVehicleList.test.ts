import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchVehicleRetireRequest,
  adminLaunchCreateRequest,
  adminLaunchVehicleListRequest,
} from './requestHelpers';

import {
  sampleUser1,
  sampleMission1,
  sampleLaunchVehicle1,
  sampleLaunch1,
  invalidData,
} from './sampleTestData';

let sessionId1: string;

beforeEach(() => {
  clearRequest();

  const registerRes = adminAuthRegisterRequest(
    sampleUser1.email,
    sampleUser1.password,
    sampleUser1.nameFirst,
    sampleUser1.nameLast
  );
  sessionId1 = JSON.parse(registerRes.body.toString()).controlUserSessionId;
});

describe('GET LaunchVehicleList', () => {
  describe('Expected Error Tests', () => {
    test('Invalid controlUserSessionId returns 401', () => {
      const res = adminLaunchVehicleListRequest(invalidData.invalidSessionId);

      expect(res.statusCode).toBe(401);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });
  });

  describe('Success Tests', () => {
    test('Returns empty list when there are no launch vehicles', () => {
      const res = adminLaunchVehicleListRequest(sessionId1);

      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body.toString())).toEqual({
        launchVehicles: []
      });
    });

    test('Returns non-retired launch vehicles', () => {
      const createRes1 = adminLaunchVehicleCreateRequest(
        sessionId1,
        sampleLaunchVehicle1.name,
        sampleLaunchVehicle1.description,
        sampleLaunchVehicle1.maxCrewWeight,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
      );
      const launchVehicleId1 = JSON.parse(createRes1.body.toString()).launchVehicleId;

      const createRes2 = adminLaunchVehicleCreateRequest(
        sessionId1,
        'Falcon Heavy',
        'Heavy lift rocket',
        600,
        900,
        5000,
        2000000,
        15
      );
      const launchVehicleId2 = JSON.parse(createRes2.body.toString()).launchVehicleId;

      const res = adminLaunchVehicleListRequest(sessionId1);
      const body = JSON.parse(res.body.toString());

      expect(res.statusCode).toBe(200);
      expect(body).toEqual({
        launchVehicles: [
          {
            launchVehicleId: launchVehicleId1,
            name: sampleLaunchVehicle1.name,
            assigned: false
          },
          {
            launchVehicleId: launchVehicleId2,
            name: 'Falcon Heavy',
            assigned: false
          }
        ]
      });
    });

    test('Does not include retired launch vehicles', () => {
      const createRes1 = adminLaunchVehicleCreateRequest(
        sessionId1,
        sampleLaunchVehicle1.name,
        sampleLaunchVehicle1.description,
        sampleLaunchVehicle1.maxCrewWeight,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
      );
      const launchVehicleId1 = JSON.parse(createRes1.body.toString()).launchVehicleId;

      const createRes2 = adminLaunchVehicleCreateRequest(
        sessionId1,
        'Falcon Heavy',
        'Heavy lift rocket',
        600,
        900,
        5000,
        2000000,
        15
      );
      const launchVehicleId2 = JSON.parse(createRes2.body.toString()).launchVehicleId;

      const retireRes = adminLaunchVehicleRetireRequest(sessionId1, launchVehicleId2);
      expect(retireRes.statusCode).toBe(200);

      const res = adminLaunchVehicleListRequest(sessionId1);
      const body = JSON.parse(res.body.toString());

      expect(res.statusCode).toBe(200);
      expect(body).toEqual({
        launchVehicles: [
          {
            launchVehicleId: launchVehicleId1,
            name: sampleLaunchVehicle1.name,
            assigned: false
          }
        ]
      });
    });

    test('Shows assigned true only for vehicles used by active launches', () => {
      const createRes1 = adminLaunchVehicleCreateRequest(
        sessionId1,
        sampleLaunchVehicle1.name,
        sampleLaunchVehicle1.description,
        sampleLaunchVehicle1.maxCrewWeight,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
      );
      const launchVehicleId1 = JSON.parse(createRes1.body.toString()).launchVehicleId;

      const createRes2 = adminLaunchVehicleCreateRequest(
        sessionId1,
        'Falcon Heavy',
        'Heavy lift rocket',
        600,
        900,
        5000,
        2000000,
        15
      );
      const launchVehicleId2 = JSON.parse(createRes2.body.toString()).launchVehicleId;

      const missionRes = adminMissionCreateRequest(
        sessionId1,
        sampleMission1.name,
        sampleMission1.description,
        sampleMission1.target
      );
      const missionId = JSON.parse(missionRes.body.toString()).missionId;

      const launchRes = adminLaunchCreateRequest(sessionId1, missionId, {
        launchVehicleId: launchVehicleId1,
        payload: {
          description: sampleLaunch1.payload.description,
          weight: sampleLaunch1.payload.weight,
        },
        launchParameters: {
          targetDistance: sampleLaunch1.launchParameters.targetDistance,
          fuelBurnRate: sampleLaunch1.launchParameters.fuelBurnRate,
          thrustFuel: sampleLaunch1.launchParameters.thrustFuel,
          activeGravityForce: sampleLaunch1.launchParameters.activeGravityForce,
        }
      });
      expect(launchRes.statusCode).toBe(200);

      const res = adminLaunchVehicleListRequest(sessionId1);
      const body = JSON.parse(res.body.toString());

      expect(res.statusCode).toBe(200);
      expect(body).toEqual({
        launchVehicles: [
          {
            launchVehicleId: launchVehicleId1,
            name: sampleLaunchVehicle1.name,
            assigned: true
          },
          {
            launchVehicleId: launchVehicleId2,
            name: 'Falcon Heavy',
            assigned: false
          }
        ]
      });
    });
  });
});
