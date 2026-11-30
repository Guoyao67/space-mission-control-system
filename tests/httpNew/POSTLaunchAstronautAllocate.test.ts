import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchCreateRequest,
  adminAstronautCreateRequest,
  adminAstronautAssignAstronautRequest,
  adminAstronautAllocateRequest,
} from './requestHelpers';

import {
  sampleUser1,
  sampleUser2,
  sampleMission1,
  sampleMission2,
  sampleLaunchVehicle1,
  sampleLaunch1,
  sampleAstronaut1,
  invalidData,
} from './sampleTestData';

let sessionId1: string;
let missionId1: number;
let launchId1: number;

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
  launchId1 = JSON.parse(launchRes1.body.toString()).launchId;
});

describe('POST LaunchAstronautAllocate', () => {
  describe('Expected Error tests', () => {
    test('Invalid controlUserSessionId returns 401', () => {
      const res = adminAstronautAllocateRequest(
        invalidData.invalidSessionId,
        missionId1,
        launchId1,
        1
      );

      expect(res.statusCode).toBe(401);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Invalid missionId returns 403', () => {
      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const res = adminAstronautAllocateRequest(
        sessionId1,
        999999,
        launchId1,
        astronautId
      );

      expect(res.statusCode).toBe(403);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Mission owned by another user returns 403', () => {
      const registerRes2 = adminAuthRegisterRequest(
        sampleUser2.email,
        sampleUser2.password,
        sampleUser2.nameFirst,
        sampleUser2.nameLast
      );
      const sessionId2 = JSON.parse(registerRes2.body.toString()).controlUserSessionId;

      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const res = adminAstronautAllocateRequest(
        sessionId2,
        missionId1,
        launchId1,
        astronautId
      );

      expect(res.statusCode).toBe(403);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Invalid astronautId returns 400', () => {
      const res = adminAstronautAllocateRequest(
        sessionId1,
        missionId1,
        launchId1,
        999999
      );

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Invalid launchId returns 400', () => {
      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const assignRes = adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId);
      expect(assignRes.statusCode).toBe(200);

      const res = adminAstronautAllocateRequest(
        sessionId1,
        missionId1,
        999999,
        astronautId
      );

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Launch belongs to a different mission returns 400', () => {
      const missionRes2 = adminMissionCreateRequest(
        sessionId1,
        sampleMission2.name,
        sampleMission2.description,
        sampleMission2.target
      );
      const missionId2 = JSON.parse(missionRes2.body.toString()).missionId;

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

      const launchRes2 = adminLaunchCreateRequest(sessionId1, missionId2, {
        launchVehicleId: launchVehicleId2,
        payload: {
          description: 'Mission two payload',
          weight: 300,
        },
        launchParameters: {
          targetDistance: sampleLaunch1.launchParameters.targetDistance,
          fuelBurnRate: sampleLaunch1.launchParameters.fuelBurnRate,
          thrustFuel: sampleLaunch1.launchParameters.thrustFuel,
          activeGravityForce: sampleLaunch1.launchParameters.activeGravityForce,
        }
      });
      const launchId2 = JSON.parse(launchRes2.body.toString()).launchId;

      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const assignRes = adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId);
      expect(assignRes.statusCode).toBe(200);

      const res = adminAstronautAllocateRequest(
        sessionId1,
        missionId1,
        launchId2,
        astronautId
      );

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Astronaut not assigned to mission returns 400', () => {
      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const res = adminAstronautAllocateRequest(
        sessionId1,
        missionId1,
        launchId1,
        astronautId
      );

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });

    test('Astronaut already allocated to another active launch returns 400', () => {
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
          description: 'Second launch payload',
          weight: 300,
        },
        launchParameters: {
          targetDistance: sampleLaunch1.launchParameters.targetDistance,
          fuelBurnRate: sampleLaunch1.launchParameters.fuelBurnRate,
          thrustFuel: sampleLaunch1.launchParameters.thrustFuel,
          activeGravityForce: sampleLaunch1.launchParameters.activeGravityForce,
        }
      });
      const launchId2 = JSON.parse(launchRes2.body.toString()).launchId;

      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const assignRes = adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId);
      expect(assignRes.statusCode).toBe(200);

      const allocateRes1 = adminAstronautAllocateRequest(sessionId1, missionId1, launchId1, astronautId);
      expect(allocateRes1.statusCode).toBe(200);

      const allocateRes2 = adminAstronautAllocateRequest(sessionId1, missionId1, launchId2, astronautId);

      expect(allocateRes2.statusCode).toBe(400);
      expect(JSON.parse(allocateRes2.body.toString())).toHaveProperty('error');
    });

    test('Astronaut already allocated to this launch returns 400', () => {
      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const assignRes = adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId);
      expect(assignRes.statusCode).toBe(200);

      const allocateRes1 = adminAstronautAllocateRequest(sessionId1, missionId1, launchId1, astronautId);
      expect(allocateRes1.statusCode).toBe(200);

      const allocateRes2 = adminAstronautAllocateRequest(sessionId1, missionId1, launchId1, astronautId);

      expect(allocateRes2.statusCode).toBe(400);
      expect(JSON.parse(allocateRes2.body.toString())).toHaveProperty('error');
    });

    test('Exceeding max crew weight returns 400', () => {
      const tightLvRes = adminLaunchVehicleCreateRequest(
        sessionId1,
        'Tight Crew Vehicle',
        sampleLaunchVehicle1.description,
        100,
        sampleLaunchVehicle1.maxPayloadWeight,
        sampleLaunchVehicle1.launchVehicleWeight,
        sampleLaunchVehicle1.thrustCapacity,
        sampleLaunchVehicle1.maneuveringFuel
      );
      const tightLaunchVehicleId = JSON.parse(tightLvRes.body.toString()).launchVehicleId;

      const tightLaunchRes = adminLaunchCreateRequest(sessionId1, missionId1, {
        launchVehicleId: tightLaunchVehicleId,
        payload: {
          description: 'Tight payload',
          weight: 300,
        },
        launchParameters: {
          targetDistance: sampleLaunch1.launchParameters.targetDistance,
          fuelBurnRate: sampleLaunch1.launchParameters.fuelBurnRate,
          thrustFuel: sampleLaunch1.launchParameters.thrustFuel,
          activeGravityForce: sampleLaunch1.launchParameters.activeGravityForce,
        }
      });
      const tightLaunchId = JSON.parse(tightLaunchRes.body.toString()).launchId;

      const astroRes1 = adminAstronautCreateRequest(
        sessionId1,
        'Chris',
        'One',
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        60,
        sampleAstronaut1.height
      );
      const astronautId1 = JSON.parse(astroRes1.body.toString()).astronautId;

      const astroRes2 = adminAstronautCreateRequest(
        sessionId1,
        'Casey',
        'Two',
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        60,
        sampleAstronaut1.height
      );
      const astronautId2 = JSON.parse(astroRes2.body.toString()).astronautId;

      expect(adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId1).statusCode).toBe(200);
      expect(adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId2).statusCode).toBe(200);

      expect(adminAstronautAllocateRequest(sessionId1, missionId1, tightLaunchId, astronautId1).statusCode).toBe(200);
      const secondAllocationRes = adminAstronautAllocateRequest(sessionId1, missionId1, tightLaunchId, astronautId2);

      expect(secondAllocationRes.statusCode).toBe(400);
      expect(JSON.parse(secondAllocationRes.body.toString())).toHaveProperty('error');
    });
  });

  describe('Success tests', () => {
    test('Correct output', () => {
      const astroRes = adminAstronautCreateRequest(
        sessionId1,
        sampleAstronaut1.nameFirst,
        sampleAstronaut1.nameLast,
        sampleAstronaut1.rank,
        sampleAstronaut1.age,
        sampleAstronaut1.weight,
        sampleAstronaut1.height
      );
      const astronautId = JSON.parse(astroRes.body.toString()).astronautId;

      const assignRes = adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId);
      expect(assignRes.statusCode).toBe(200);

      const allocateRes = adminAstronautAllocateRequest(sessionId1, missionId1, launchId1, astronautId);
      expect(allocateRes.statusCode).toBe(200);
      expect(JSON.parse(allocateRes.body.toString())).toEqual({});
    });
  });
});
