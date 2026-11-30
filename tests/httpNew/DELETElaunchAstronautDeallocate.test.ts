import { clearRequest, adminAuthRegisterRequest, adminAstronautDeallocateRequest, adminMissionCreateRequest, adminLaunchCreateRequest, adminLaunchVehicleCreateRequest, adminAstronautCreateRequest, adminAstronautAllocateRequest, adminAstronautAssignAstronautRequest, adminLaunchStateUpdateRequest } from './requestHelpers';
import { sampleData } from './sampleTestData';

describe('DELETE /v1/admin/mission/:missionid/launch/:launchid/allocate/:astronautid', () => {
  let controlUserSessionId: string;
  let missionId: number;
  let launchId: number;
  let astronautId: number;

  beforeEach(() => {
    clearRequest();

    const userRes = adminAuthRegisterRequest(
      sampleData.controlUsers[0].email,
      sampleData.controlUsers[0].password,
      sampleData.controlUsers[0].nameFirst,
      sampleData.controlUsers[0].nameLast
    );
    const userBody = JSON.parse(userRes.body.toString());
    controlUserSessionId = userBody.controlUserSessionId;

    const missionRes = adminMissionCreateRequest(
      controlUserSessionId,
      sampleData.missions[0].name,
      sampleData.missions[0].description,
      sampleData.missions[0].target
    );
    const missionBody = JSON.parse(missionRes.body.toString());
    missionId = missionBody.missionId;

    const vehicleRes = adminLaunchVehicleCreateRequest(
      controlUserSessionId,
      sampleData.launchVehicles[0].name,
      sampleData.launchVehicles[0].description,
      sampleData.launchVehicles[0].maxCrewWeight,
      sampleData.launchVehicles[0].maxPayloadWeight,
      sampleData.launchVehicles[0].launchVehicleWeight,
      sampleData.launchVehicles[0].thrustCapacity,
      sampleData.launchVehicles[0].maneuveringFuel
    );
    const vehicleBody = JSON.parse(vehicleRes.body.toString());
    const launchVehicleId = vehicleBody.launchVehicleId;

    const astronautRes = adminAstronautCreateRequest(
      controlUserSessionId,
      sampleData.astronauts[0].nameFirst,
      sampleData.astronauts[0].nameLast,
      sampleData.astronauts[0].rank,
      sampleData.astronauts[0].age,
      sampleData.astronauts[0].weight,
      sampleData.astronauts[0].height
    );
    const astronautBody = JSON.parse(astronautRes.body.toString());
    astronautId = astronautBody.astronautId;

    const assignRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(assignRes.statusCode).toBe(200);

    const launchRes = adminLaunchCreateRequest(
      controlUserSessionId,
      missionId,
      {
        launchVehicleId,
        payload: {
          description: sampleData.launches[0].payloadDescription,
          weight: sampleData.launches[0].payloadWeight,
        },
        launchParameters: {
          targetDistance: sampleData.launches[0].targetDistance,
          fuelBurnRate: sampleData.launches[0].fuelBurnRate,
          thrustFuel: sampleData.launches[0].thrustFuel,
          activeGravityForce: sampleData.launches[0].activeGravityForce,
        },
      }
    );
    const launchBody = JSON.parse(launchRes.body.toString());
    launchId = launchBody.launchId;
  });

  describe('success cases', () => {
    test('successfully deallocates astronaut', () => {
      const allocateRes = adminAstronautAllocateRequest(
        controlUserSessionId,
        missionId,
        launchId,
        astronautId
      );
      expect(allocateRes.statusCode).toBe(200);

      const res = adminAstronautDeallocateRequest(
        controlUserSessionId,
        missionId,
        launchId,
        astronautId
      );

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body.toString());
      expect(body).toStrictEqual({});
    });
  });

  describe('error cases', () => {
    test('invalid session - empty string', () => {
      const res = adminAstronautDeallocateRequest(
        '',
        missionId,
        launchId,
        astronautId
      );

      expect(res.statusCode).toBe(401);
    });

    test('invalid session - does not refer to valid logged in user', () => {
      const res = adminAstronautDeallocateRequest(
        'invalid-session',
        missionId,
        launchId,
        astronautId
      );

      expect(res.statusCode).toBe(401);
    });

    test('mission does not exist', () => {
      // Per spec: missionId does not exist → 403
      const res = adminAstronautDeallocateRequest(
        controlUserSessionId,
        999999,
        launchId,
        astronautId
      );

      expect(res.statusCode).toBe(403);
    });

    test('not owner of mission', () => {
      // Register a second user with a valid session but not the mission owner
      const user2Res = adminAuthRegisterRequest(
        sampleData.controlUsers[1].email,
        sampleData.controlUsers[1].password,
        sampleData.controlUsers[1].nameFirst,
        sampleData.controlUsers[1].nameLast
      );
      const user2Body = JSON.parse(user2Res.body.toString());
      const user2SessionId = user2Body.controlUserSessionId;

      const res = adminAstronautDeallocateRequest(
        user2SessionId,
        missionId,
        launchId,
        astronautId
      );

      expect(res.statusCode).toBe(403);
    });

    test('launch does not exist', () => {
      const res = adminAstronautDeallocateRequest(
        controlUserSessionId,
        missionId,
        999999,
        astronautId
      );

      expect(res.statusCode).toBe(400);
    });

    test('launch does not belong to this mission', () => {
      const missionRes2 = adminMissionCreateRequest(
        controlUserSessionId,
        sampleData.missions[1].name,
        sampleData.missions[1].description,
        sampleData.missions[1].target
      );
      const missionId2 = JSON.parse(missionRes2.body.toString()).missionId;

      const vehicleRes2 = adminLaunchVehicleCreateRequest(
        controlUserSessionId,
        `${sampleData.launchVehicles[0].name} II`,
        sampleData.launchVehicles[0].description,
        sampleData.launchVehicles[0].maxCrewWeight,
        sampleData.launchVehicles[0].maxPayloadWeight,
        sampleData.launchVehicles[0].launchVehicleWeight,
        sampleData.launchVehicles[0].thrustCapacity,
        sampleData.launchVehicles[0].maneuveringFuel
      );
      const launchVehicleId2 = JSON.parse(vehicleRes2.body.toString()).launchVehicleId;

      const launchRes2 = adminLaunchCreateRequest(
        controlUserSessionId,
        missionId2,
        {
          launchVehicleId: launchVehicleId2,
          payload: {
            description: sampleData.launches[1].payloadDescription,
            weight: sampleData.launches[1].payloadWeight,
          },
          launchParameters: {
            targetDistance: sampleData.launches[1].targetDistance,
            fuelBurnRate: sampleData.launches[1].fuelBurnRate,
            thrustFuel: sampleData.launches[1].thrustFuel,
            activeGravityForce: sampleData.launches[1].activeGravityForce,
          },
        }
      );
      const launchId2 = JSON.parse(launchRes2.body.toString()).launchId;

      const res = adminAstronautDeallocateRequest(
        controlUserSessionId,
        missionId,
        launchId2,
        astronautId
      );

      expect(res.statusCode).toBe(400);
    });

    test('astronaut not allocated', () => {
      const res = adminAstronautDeallocateRequest(
        controlUserSessionId,
        missionId,
        launchId,
        astronautId
      );

      expect(res.statusCode).toBe(400);
    });

    test('launch is in progress', () => {
      const allocateRes = adminAstronautAllocateRequest(
        controlUserSessionId,
        missionId,
        launchId,
        astronautId
      );
      expect(allocateRes.statusCode).toBe(200);

      const stateRes = adminLaunchStateUpdateRequest(controlUserSessionId, missionId, launchId, 'LIFTOFF');
      expect(stateRes.statusCode).toBe(200);

      const res = adminAstronautDeallocateRequest(
        controlUserSessionId,
        missionId,
        launchId,
        astronautId
      );

      expect(res.statusCode).toBe(400);
    });
  });
});
