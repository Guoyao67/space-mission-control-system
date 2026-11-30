import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchCreateRequest,
  adminLaunchStateUpdateRequest,
  adminLaunchListRequest,
} from './requestHelpers';

import {
  sampleUser1,
  sampleUser2,
  sampleMission1,
  sampleMission2,
  sampleLaunchVehicle1,
  sampleLaunch1,
  invalidData,
} from './sampleTestData';

let sessionId1: string;
let missionId1: number;

beforeEach(() => {
  clearRequest();

  const registerRes1 = adminAuthRegisterRequest(
    sampleUser1.email,
    sampleUser1.password,
    sampleUser1.nameFirst,
    sampleUser1.nameLast
  );
  sessionId1 = JSON.parse(registerRes1.body.toString()).controlUserSessionId;

  const missionRes1 = adminMissionCreateRequest(
    sessionId1,
    sampleMission1.name,
    sampleMission1.description,
    sampleMission1.target
  );
  missionId1 = JSON.parse(missionRes1.body.toString()).missionId;
});

describe('GET LaunchList', () => {
  describe('Expected Error Tests', () => {
    test('Invalid controlUserSessionId returns 401', () => {
      const res = adminLaunchListRequest(invalidData.invalidSessionId);

      expect(res.statusCode).toBe(401);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });
  });

  describe('Success Tests', () => {
    test('Returns empty active and completed launch arrays when user has no launches', () => {
      const res = adminLaunchListRequest(sessionId1);

      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body.toString())).toEqual({
        activeLaunches: [],
        completedLaunches: [],
      });
    });

    test('Separates active and completed launches for current user only', () => {
      const lvRes1 = adminLaunchVehicleCreateRequest(
        sessionId1,
        sampleLaunchVehicle1.name,
        sampleLaunchVehicle1.description,
        sampleLaunchVehicle1.maxCrewWeight,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
      );
      const launchVehicleId1 = JSON.parse(lvRes1.body.toString()).launchVehicleId;

      const launchRes1 = adminLaunchCreateRequest(sessionId1, missionId1, {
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
      const activeLaunchId = JSON.parse(launchRes1.body.toString()).launchId;

      const lvRes2 = adminLaunchVehicleCreateRequest(
        sessionId1,
        `${sampleLaunchVehicle1.name} II`,
        sampleLaunchVehicle1.description,
        sampleLaunchVehicle1.maxCrewWeight,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
      );
      const launchVehicleId2 = JSON.parse(lvRes2.body.toString()).launchVehicleId;

      const launchRes2 = adminLaunchCreateRequest(sessionId1, missionId1, {
        launchVehicleId: launchVehicleId2,
        payload: {
          description: 'GPS Payload',
          weight: 300,
        },
        launchParameters: {
          targetDistance: sampleLaunch1.launchParameters.targetDistance,
          fuelBurnRate: sampleLaunch1.launchParameters.fuelBurnRate,
          thrustFuel: sampleLaunch1.launchParameters.thrustFuel,
          activeGravityForce: sampleLaunch1.launchParameters.activeGravityForce,
        }
      });
      const completedLaunchId = JSON.parse(launchRes2.body.toString()).launchId;

      const faultRes = adminLaunchStateUpdateRequest(sessionId1, missionId1, completedLaunchId, 'FAULT');
      expect(faultRes.statusCode).toBe(200);

      const registerRes2 = adminAuthRegisterRequest(
        sampleUser2.email,
        sampleUser2.password,
        sampleUser2.nameFirst,
        sampleUser2.nameLast
      );
      const sessionId2 = JSON.parse(registerRes2.body.toString()).controlUserSessionId;

      const missionRes2 = adminMissionCreateRequest(
        sessionId2,
        sampleMission2.name,
        sampleMission2.description,
        sampleMission2.target
      );
      const missionId2 = JSON.parse(missionRes2.body.toString()).missionId;

      const lvRes3 = adminLaunchVehicleCreateRequest(
        sessionId2,
        'Other User Vehicle',
        sampleLaunchVehicle1.description,
        sampleLaunchVehicle1.maxCrewWeight,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
      );
      const launchVehicleId3 = JSON.parse(lvRes3.body.toString()).launchVehicleId;

      const launchRes3 = adminLaunchCreateRequest(sessionId2, missionId2, {
        launchVehicleId: launchVehicleId3,
        payload: {
          description: 'Other User Payload',
          weight: 300,
        },
        launchParameters: {
          targetDistance: sampleLaunch1.launchParameters.targetDistance,
          fuelBurnRate: sampleLaunch1.launchParameters.fuelBurnRate,
          thrustFuel: sampleLaunch1.launchParameters.thrustFuel,
          activeGravityForce: sampleLaunch1.launchParameters.activeGravityForce,
        }
      });
      const otherUserLaunchId = JSON.parse(launchRes3.body.toString()).launchId;

      const res = adminLaunchListRequest(sessionId1);
      const body = JSON.parse(res.body.toString());

      expect(res.statusCode).toBe(200);
      expect(body.activeLaunches).toEqual(expect.arrayContaining([activeLaunchId]));
      expect(body.completedLaunches).toEqual(expect.arrayContaining([completedLaunchId]));
      expect(body.activeLaunches).not.toContain(otherUserLaunchId);
      expect(body.completedLaunches).not.toContain(otherUserLaunchId);
    });
  });
});
