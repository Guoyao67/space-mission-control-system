import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminAstronautCreateRequest,
  adminAstronautAssignAstronautRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchCreateRequest,
  adminAstronautAllocateRequest,
  adminAstronautLlmChatHistoryRequest,
} from '../httpNew/requestHelpers';
import {
  sampleUser1,
  sampleMission1,
  sampleAstronaut1,
  sampleLaunchVehicle1,
  sampleLaunch1,
  invalidData,
} from '../httpNew/sampleTestData';

let controlUserSessionId: string;
let missionId: number;
let astronautId: number;
let launchId: number;

beforeEach(() => {
  clearRequest();

  const registerRes = adminAuthRegisterRequest(
    sampleUser1.email,
    sampleUser1.password,
    sampleUser1.nameFirst,
    sampleUser1.nameLast
  );
  controlUserSessionId = JSON.parse(registerRes.body.toString()).controlUserSessionId;

  const missionRes = adminMissionCreateRequest(
    controlUserSessionId,
    sampleMission1.name,
    sampleMission1.description,
    sampleMission1.target
  );
  missionId = JSON.parse(missionRes.body.toString()).missionId;

  const astronautRes = adminAstronautCreateRequest(
    controlUserSessionId,
    sampleAstronaut1.nameFirst,
    sampleAstronaut1.nameLast,
    sampleAstronaut1.rank,
    sampleAstronaut1.age,
    sampleAstronaut1.weight,
    sampleAstronaut1.height
  );
  astronautId = JSON.parse(astronautRes.body.toString()).astronautId;

  const assignRes = adminAstronautAssignAstronautRequest(
    controlUserSessionId,
    missionId,
    astronautId
  );
  expect(assignRes.statusCode).toBe(200);

  const launchVehicleRes = adminLaunchVehicleCreateRequest(
    controlUserSessionId,
    sampleLaunchVehicle1.name,
    sampleLaunchVehicle1.description,
    sampleLaunchVehicle1.maxCrewWeight,
    sampleLaunchVehicle1.maxPayloadWeight,
    sampleLaunchVehicle1.launchVehicleWeight,
    sampleLaunchVehicle1.thrustCapacity,
    sampleLaunchVehicle1.maneuveringFuel
  );
  const launchVehicleId = JSON.parse(launchVehicleRes.body.toString()).launchVehicleId;

  const launchRes = adminLaunchCreateRequest(
    controlUserSessionId,
    missionId,
    {
      launchVehicleId,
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
    }
  );
  launchId = JSON.parse(launchRes.body.toString()).launchId;
});

describe('GET /v1/admin/astronaut/:astronautid/llmchat', () => {
  test('Returns 400 when astronautId is invalid', () => {
    const res = adminAstronautLlmChatHistoryRequest(invalidData.invalidId);

    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
  });

  test('Returns 400 when astronaut is not currently in an active launch', () => {
    const res = adminAstronautLlmChatHistoryRequest(astronautId);

    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body.toString())).toEqual({ error: expect.any(String) });
  });

  test('Returns 200 and empty chat history for astronaut in an active launch with no messages', () => {
    const allocateRes = adminAstronautAllocateRequest(
      controlUserSessionId,
      missionId,
      launchId,
      astronautId
    );
    expect(allocateRes.statusCode).toBe(200);

    const res = adminAstronautLlmChatHistoryRequest(astronautId);

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body.toString())).toStrictEqual({
      chatHistory: []
    });
  });
});
