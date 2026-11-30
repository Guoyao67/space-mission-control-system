import { missionLaunchState } from '../../src/type';
import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchCreateRequest,
  adminLaunchStateUpdateRequest,
  adminLaunchInfoRequest,
  adminAstronautCreateRequest,
  adminAstronautAssignAstronautRequest,
  adminAstronautAllocateRequest,
} from './requestHelpers';

import {
  sampleUser1,
  sampleUser2,
  sampleMission1,
  sampleLaunchVehicle1,
  sampleLaunch1,
  sampleAstronaut1,
  invalidData
} from './sampleTestData';

let sessionId1: string;
let missionId1: number;
let launchVehicleId1: number;
let launchId1: number;

function parseBody(res: any) {
  return JSON.parse(res.body.toString());
}

function runAction(action: string) {
  return adminLaunchStateUpdateRequest(sessionId1, missionId1, launchId1, action);
}

function getLaunchInfo() {
  const res = adminLaunchInfoRequest(sessionId1, missionId1, launchId1);
  expect(res.statusCode).toBe(200);
  return parseBody(res);
}

beforeEach(() => {
  clearRequest();

  const registerRes = adminAuthRegisterRequest(
    sampleUser1.email,
    sampleUser1.password,
    sampleUser1.nameFirst,
    sampleUser1.nameLast
  );
  sessionId1 = parseBody(registerRes).controlUserSessionId;

  const missionRes = adminMissionCreateRequest(
    sessionId1,
    sampleMission1.name,
    sampleMission1.description,
    sampleMission1.target
  );
  missionId1 = parseBody(missionRes).missionId;

  const launchVehicleRes = adminLaunchVehicleCreateRequest(
    sessionId1,
    sampleLaunchVehicle1.name,
    sampleLaunchVehicle1.description,
    sampleLaunchVehicle1.maxCrewWeight,
    sampleLaunchVehicle1.maxPayloadWeight,
    sampleLaunchVehicle1.launchVehicleWeight,
    sampleLaunchVehicle1.thrustCapacity,
    sampleLaunchVehicle1.maneuveringFuel
  );
  launchVehicleId1 = parseBody(launchVehicleRes).launchVehicleId;

  const launchRes = adminLaunchCreateRequest(sessionId1, missionId1, {...sampleLaunch1, launchVehicleId: launchVehicleId1,});
  launchId1 = parseBody(launchRes).launchId;
});

describe('PUT LaunchStatusUpdate', () => {
  describe('Expected Error tests', () => {
    test('Invalid controlUserSessionId returns 401', () => {
      const res = adminLaunchStateUpdateRequest(invalidData.invalidSessionId, missionId1, launchId1, 'LIFTOFF');

      expect(res.statusCode).toBe(401);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('Invalid missionId returns 403', () => {
      const res = adminLaunchStateUpdateRequest(sessionId1, 999999, launchId1, 'LIFTOFF');

      expect(res.statusCode).toBe(403);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('Invalid launchId returns 400', () => {
      const res = adminLaunchStateUpdateRequest(sessionId1, missionId1, 999999, 'LIFTOFF');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('READY_TO_LAUNCH with invalid action returns 400', () => {
      const res = runAction('DEPLOY_PAYLOAD');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('LAUNCHING with invalid action returns 400', () => {
      runAction('LIFTOFF');

      const res = runAction('GO_HOME');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('MANEUVERING with invalid action returns 400', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');

      const res = runAction('RETURN');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('COASTING with invalid action returns 400', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');

      const res = runAction('GO_HOME');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('MISSION_COMPLETE with invalid action returns 400', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');
      runAction('DEPLOY_PAYLOAD');

      const res = runAction('RETURN');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('RE_ENTRY with invalid action returns 400', () => {
      runAction('FAULT');

      const res = runAction('STABLE_ORBIT');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('READY_TO_LAUNCH with SKIP_WAITING returns 400', () => {
      const res = runAction('SKIP_WAITING');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('LAUNCHING with LIFTOFF returns 400', () => {
      runAction('LIFTOFF');

      const res = runAction('LIFTOFF');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('READY_TO_LAUNCH with CORRECTION returns 400', () => {
      const res = runAction('CORRECTION');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('READY_TO_LAUNCH with FIRE_THRUSTERS returns 400', () => {
      const res = runAction('FIRE_THRUSTERS');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

    test('CORRECTION with insufficient maneuvering fuel moves launch to REENTRY', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');
      runAction('SKIP_WAITING');

      const res = runAction('CORRECTION');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toEqual({error: expect.any(String)});
      expect(getLaunchInfo().state).toBe(missionLaunchState.REENTRY);
    });

    test('FIRE_THRUSTERS with insufficient maneuvering fuel moves launch to REENTRY', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');
      runAction('SKIP_WAITING');

      const res = runAction('FIRE_THRUSTERS');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toEqual({error: expect.any(String)});
      expect(getLaunchInfo().state).toBe(missionLaunchState.REENTRY);
    });

    test('LIFTOFF with newly allocated heavy crew can trigger FAULT', () => {
      const firstNames = ['James', 'Chris', 'Alex', 'Taylor', 'Jordan'];
      const lastNames = ['Kirk', 'Stone', 'Reed', 'Blake', 'Hayes'];

      const customVehicleRes = adminLaunchVehicleCreateRequest(
        sessionId1,
        'Boundary Rocket',
        sampleLaunchVehicle1.description,
        500,
        150,
        1000,
        100000,
        sampleLaunchVehicle1.maneuveringFuel
      );
      expect(customVehicleRes.statusCode).toBe(200);
      const customLaunchVehicleId = parseBody(customVehicleRes).launchVehicleId;

      const customLaunchRes = adminLaunchCreateRequest(sessionId1, missionId1, {
        launchVehicleId: customLaunchVehicleId,
        payload: {
          description: 'Boundary payload',
          weight: 100,
        },
        launchParameters: {
          targetDistance: 80000,
          thrustFuel: sampleLaunch1.launchParameters.thrustFuel,
          fuelBurnRate: sampleLaunch1.launchParameters.fuelBurnRate,
          activeGravityForce: sampleLaunch1.launchParameters.activeGravityForce,
        }
      });
      expect(customLaunchRes.statusCode).toBe(200);
      const customLaunchId = parseBody(customLaunchRes).launchId;

      for (let i = 0; i < 5; i++) {
        const astronautRes = adminAstronautCreateRequest(
          sessionId1,
          firstNames[i],
          lastNames[i],
          sampleAstronaut1.rank,
          sampleAstronaut1.age,
          100,
          sampleAstronaut1.height
        );
        expect(astronautRes.statusCode).toBe(200);
        const astronautId = parseBody(astronautRes).astronautId;

        const assignRes = adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId);
        expect(assignRes.statusCode).toBe(200);

        const allocateRes = adminAstronautAllocateRequest(sessionId1, missionId1, customLaunchId, astronautId);
        expect(allocateRes.statusCode).toBe(200);
      }

      const res = adminLaunchStateUpdateRequest(sessionId1, missionId1, customLaunchId, 'LIFTOFF');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toEqual({ error: expect.any(String) });

      const launchInfoRes = adminLaunchInfoRequest(sessionId1, missionId1, customLaunchId);
      expect(launchInfoRes.statusCode).toBe(200);
      expect(parseBody(launchInfoRes).state).toBe(missionLaunchState.ON_EARTH);
    });

    test('MISSION_COMPLETE with FAULT returns 400', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');
      runAction('DEPLOY_PAYLOAD');

      const res = runAction('FAULT');

      expect(res.statusCode).toBe(400);
      expect(parseBody(res)).toHaveProperty('error');
    });

  });

  describe('Success tests', () => {
    test('correct output - expect {}', () => {
      const res = runAction('LIFTOFF');

      expect(res.statusCode).toBe(200);
      expect(parseBody(res)).toEqual({});
    });

    test('LIFTOFF updates state to LAUNCHING', () => {
      runAction('LIFTOFF');

      expect(getLaunchInfo().state).toBe(missionLaunchState.LAUNCHING);
    });

    test('LIFTOFF then SKIP_WAITING updates state to MANEUVERING', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');

      expect(getLaunchInfo().state).toBe(missionLaunchState.MANEUVERING);
    });

    test('CORRECTION updates state to LAUNCHING and deducts fuel', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');

      const launchInfo = getLaunchInfo();
      expect(launchInfo.state).toBe(missionLaunchState.LAUNCHING);
      expect(launchInfo.launchVehicle.maneuveringFuelRemaining).toBe(7);
    });

    test('CORRECTION then SKIP_WAITING updates state to MANEUVERING', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('CORRECTION');
      runAction('SKIP_WAITING');

      expect(getLaunchInfo().state).toBe(missionLaunchState.MANEUVERING);
    });

    test('FIRE_THRUSTERS updates state to COASTING and deducts fuel', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');

      const launchInfo = getLaunchInfo();
      expect(launchInfo.state).toBe(missionLaunchState.COASTING);
      expect(launchInfo.launchVehicle.maneuveringFuelRemaining).toBe(7);
    });

    test('SKIP_WAITING from MANEUVERING updates state to COASTING', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('SKIP_WAITING');

      expect(getLaunchInfo().state).toBe(missionLaunchState.COASTING);
    });

    test('DEPLOY_PAYLOAD updates state to MISSION_COMPLETE', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');
      runAction('DEPLOY_PAYLOAD');

      const launchInfo = getLaunchInfo();
      expect(launchInfo.state).toBe(missionLaunchState.MISSION_COMPLETE);
      expect(launchInfo.payload.deployed).toBe(true);
    });

    test('GO_HOME updates state to REENTRY', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');
      runAction('DEPLOY_PAYLOAD');
      runAction('GO_HOME');

      expect(getLaunchInfo().state).toBe(missionLaunchState.REENTRY);
    });

    test('RETURN updates state to ON_EARTH', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');
      runAction('DEPLOY_PAYLOAD');
      runAction('GO_HOME');
      runAction('RETURN');

      const launchInfo = getLaunchInfo();
      expect(launchInfo.state).toBe(missionLaunchState.ON_EARTH);
      expect(launchInfo.allocatedAstronauts).toEqual([]);
    });

    test('FAULT from READY_TO_LAUNCH updates state to ON_EARTH', () => {
      runAction('FAULT');

      expect(getLaunchInfo().state).toBe(missionLaunchState.ON_EARTH);
    });

    test('FAULT from LAUNCHING then RETURN updates state to ON_EARTH', () => {
      runAction('LIFTOFF');
      runAction('FAULT');
      runAction('RETURN');

      expect(getLaunchInfo().state).toBe(missionLaunchState.ON_EARTH);
    });

    test('FAULT from MANEUVERING then RETURN updates state to ON_EARTH', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FAULT');
      runAction('RETURN');

      expect(getLaunchInfo().state).toBe(missionLaunchState.ON_EARTH);
    });

    test('FAULT from COASTING then RETURN updates state to ON_EARTH', () => {
      runAction('LIFTOFF');
      runAction('SKIP_WAITING');
      runAction('FIRE_THRUSTERS');
      runAction('FAULT');
      runAction('RETURN');

      expect(getLaunchInfo().state).toBe(missionLaunchState.ON_EARTH);
    });

  });
});
