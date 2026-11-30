import {
    clearRequest,
    adminAuthRegisterRequest,
    adminMissionCreateRequest,
    adminLaunchVehicleCreateRequest,
    adminLaunchCreateRequest,
    adminLaunchStateUpdateRequest,
    adminPayloadDeployedListRequest,
  } from '../httpNew/requestHelpers';
  import {
    sampleUser1,
    sampleMission1,
    sampleMission2,
    sampleLaunchVehicle1,
    sampleLaunch1,
    invalidData,
    sampleData,
  } from '../httpNew/sampleTestData';
  
  function parseBody(res: any) {
    return JSON.parse(res.body.toString());
  }
  
  let sessionId1: string;
  let missionId1: number;
  let missionId2: number;
  let launchVehicleId1: number;
  let launchVehicleId2: number;
  let launchId1: number;
  let launchId2: number;
  
  function advanceToDeployed(sessionId: string, missionId: number, launchId: number) {
    adminLaunchStateUpdateRequest(sessionId, missionId, launchId, 'LIFTOFF');
    adminLaunchStateUpdateRequest(sessionId, missionId, launchId, 'ORBIT_STABLE');
    adminLaunchStateUpdateRequest(sessionId, missionId, launchId, 'FIRE_THRUSTERS');
    adminLaunchStateUpdateRequest(sessionId, missionId, launchId, 'DEPLOY_PAYLOAD');
  }
  
  beforeEach(() => {
    clearRequest();
  
    sessionId1 = parseBody(adminAuthRegisterRequest(
      sampleUser1.email, sampleUser1.password, sampleUser1.nameFirst, sampleUser1.nameLast
    )).controlUserSessionId;
  
    missionId1 = parseBody(adminMissionCreateRequest(
      sessionId1, sampleMission1.name, sampleMission1.description, sampleMission1.target
    )).missionId;
  
    missionId2 = parseBody(adminMissionCreateRequest(
      sessionId1, sampleMission2.name, sampleMission2.description, sampleMission2.target
    )).missionId;
  
    launchVehicleId1 = parseBody(adminLaunchVehicleCreateRequest(
      sessionId1,
      sampleLaunchVehicle1.name, sampleLaunchVehicle1.description,
      sampleLaunchVehicle1.maxCrewWeight, sampleLaunchVehicle1.maxPayloadWeight,
      sampleLaunchVehicle1.launchVehicleWeight, sampleLaunchVehicle1.thrustCapacity,
      sampleLaunchVehicle1.maneuveringFuel
    )).launchVehicleId;
  
    launchId1 = parseBody(adminLaunchCreateRequest(sessionId1, missionId1, {
      ...sampleLaunch1, launchVehicleId: launchVehicleId1,
    })).launchId;

    const sampleLaunchVehicle2 = sampleData.launchVehicles[1];
  
    launchVehicleId2 = parseBody(adminLaunchVehicleCreateRequest(
        sessionId1,
        sampleLaunchVehicle2.name, sampleLaunchVehicle2.description,
        sampleLaunchVehicle2.maxCrewWeight, sampleLaunchVehicle2.maxPayloadWeight,
        sampleLaunchVehicle2.launchVehicleWeight, sampleLaunchVehicle2.thrustCapacity,
        sampleLaunchVehicle2.maneuveringFuel
    )).launchVehicleId;
  
    launchId2 = parseBody(adminLaunchCreateRequest(sessionId1, missionId2, {
      ...sampleLaunch1,
      launchVehicleId: launchVehicleId2,
      payload: { description: 'GPS Satellite', weight: 300 },
    })).launchId;
  });
  
  describe('GET /v1/admin/payload/deployedList ERROR', () => {
    test('returns 401 for empty controlUserSessionId', () => {
      const res = adminPayloadDeployedListRequest('');
      expect(res.statusCode).toBe(401);
      expect(parseBody(res)).toHaveProperty('error');
    });
  
    test('returns 401 for invalid controlUserSessionId', () => {
      const res = adminPayloadDeployedListRequest(invalidData.invalidSessionId);
      expect(res.statusCode).toBe(401);
      expect(parseBody(res)).toHaveProperty('error');
    });
  
    test('returns empty list when launch has not yet reached DEPLOY_PAYLOAD', () => {
      const res = adminPayloadDeployedListRequest(sessionId1);
      expect(res.statusCode).toBe(200);
      expect(parseBody(res)).toEqual({ deployedPayloads: [] });
    });
  
    test('returns empty list when launch faulted before deployment', () => {
      adminLaunchStateUpdateRequest(sessionId1, missionId1, launchId1, 'LIFTOFF');
      adminLaunchStateUpdateRequest(sessionId1, missionId1, launchId1, 'FAULT');
      const res = adminPayloadDeployedListRequest(sessionId1);
      expect(res.statusCode).toBe(200);
      expect(parseBody(res).deployedPayloads).toHaveLength(0);
    });
  });
  
  describe('GET /v1/admin/payload/deployedList SUCCESS', () => {
    test('returns correct structure and values for a single deployed payload', () => {
      advanceToDeployed(sessionId1, missionId1, launchId1);
  
      const res = adminPayloadDeployedListRequest(sessionId1);
      expect(res.statusCode).toBe(200);
  
      const { deployedPayloads } = parseBody(res);
      expect(deployedPayloads).toHaveLength(1);
  
      const dp = deployedPayloads[0];
      expect(dp).toHaveProperty('payloadId');
      expect(dp.description).toBe(sampleLaunch1.payload.description);
      expect(dp.weight).toBe(sampleLaunch1.payload.weight);
      expect(dp.speed).toBeGreaterThan(0);
      expect(dp.relativePosition.orbitDistance).toBeCloseTo(
        sampleLaunch1.launchParameters.targetDistance + 6378000, 0
      );
      expect(dp.relativePosition.angleOfDeviation).toBeGreaterThanOrEqual(0);
      expect(dp.relativePosition.angleOfDeviation).toBeLessThan(2 * Math.PI);
    });
  
    test('speed matches expected physics (no crew allocated)', () => {
      advanceToDeployed(sessionId1, missionId1, launchId1);
      const res = adminPayloadDeployedListRequest(sessionId1);
      expect(res.statusCode).toBe(200);
      const dp = parseBody(res).deployedPayloads[0];
  
      const totalWeight = sampleLaunchVehicle1.launchVehicleWeight + sampleLaunch1.payload.weight;
      const netForce = sampleLaunchVehicle1.thrustCapacity
        - sampleLaunch1.launchParameters.activeGravityForce * totalWeight;
      const expectedSpeed = (netForce / totalWeight)
        * (sampleLaunch1.launchParameters.thrustFuel / sampleLaunch1.launchParameters.fuelBurnRate);
  
      expect(dp.speed).toBeCloseTo(expectedSpeed, 1); // as this may vary due to time stamp
    });
  
    test('only deployed payloads appear — non-deployed launch is excluded', () => {
      advanceToDeployed(sessionId1, missionId1, launchId1);
      // launchId2 stays at READY_TO_LAUNCH
      const res = adminPayloadDeployedListRequest(sessionId1);
      expect(res.statusCode).toBe(200);
      const { deployedPayloads } = parseBody(res);
      expect(deployedPayloads).toHaveLength(1);
      expect(deployedPayloads[0].description).toBe(sampleLaunch1.payload.description);
    });
  
    test('returns both payloads when two launches have deployed', () => {
      advanceToDeployed(sessionId1, missionId1, launchId1);
      advanceToDeployed(sessionId1, missionId2, launchId2);

      const res = adminPayloadDeployedListRequest(sessionId1);
      expect(res.statusCode).toBe(200);
  
      const { deployedPayloads } = parseBody(res);
      expect(deployedPayloads).toHaveLength(2);
  
      const descriptions = deployedPayloads.map((d: any) => d.description);
      expect(descriptions).toContain(sampleLaunch1.payload.description);
      expect(descriptions).toContain('GPS Satellite');
    });
  
    test('deployed payload persists in list after launch returns to ON_EARTH', () => {
      advanceToDeployed(sessionId1, missionId1, launchId1);
      adminLaunchStateUpdateRequest(sessionId1, missionId1, launchId1, 'GO_HOME');
      adminLaunchStateUpdateRequest(sessionId1, missionId1, launchId1, 'RETURN');

      const res = adminPayloadDeployedListRequest(sessionId1);
      expect(res.statusCode).toBe(200);
  
      const { deployedPayloads } = parseBody(res);
      expect(deployedPayloads).toHaveLength(1);
      expect(deployedPayloads[0].description).toBe(sampleLaunch1.payload.description);
    });
  });