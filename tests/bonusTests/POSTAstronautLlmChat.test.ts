import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminLaunchVehicleCreateRequest,
  adminLaunchCreateRequest,
  adminAstronautCreateRequest,
  adminAstronautAssignAstronautRequest,
  adminAstronautAllocateRequest,
  adminAstronautLlmChatRequest,
} from '../httpNew/requestHelpers';

import {
  sampleUser1,
  sampleMission1,
  sampleLaunchVehicle1,
  sampleLaunch1,
  sampleAstronaut1,
} from '../httpNew/sampleTestData';

let sessionId1: string;
let missionId1: number;
let launchId1: number;
let astronautId1: number;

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
  const launchVehicleId1 = JSON.parse(lvRes.body.toString()).launchVehicleId;

  const launchRes = adminLaunchCreateRequest(sessionId1, missionId1, {
    ...sampleLaunch1,
    launchVehicleId: launchVehicleId1,
  });
  launchId1 = JSON.parse(launchRes.body.toString()).launchId;

  const astronautRes = adminAstronautCreateRequest(
    sessionId1,
    sampleAstronaut1.nameFirst,
    sampleAstronaut1.nameLast,
    sampleAstronaut1.rank,
    sampleAstronaut1.age,
    sampleAstronaut1.weight,
    sampleAstronaut1.height
  );
  astronautId1 = JSON.parse(astronautRes.body.toString()).astronautId;
});

describe('POST /v1/admin/astronaut/:astronautid/llmchat', () => {
  test('400: astronautId is invalid', () => {
    const res = adminAstronautLlmChatRequest(999999, 'How far is the moon from earth?');
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body.toString())).toHaveProperty('error');
  });

  test('400: astronaut is not in an active launch', () => {
    const res = adminAstronautLlmChatRequest(astronautId1, 'What is orbital velocity?');
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body.toString())).toHaveProperty('error');
  });

  test('200: returns messageResponse for astronaut in active launch', () => {
    const assignRes = adminAstronautAssignAstronautRequest(sessionId1, missionId1, astronautId1);
    expect(assignRes.statusCode).toBe(200);

    const allocateRes = adminAstronautAllocateRequest(sessionId1, missionId1, launchId1, astronautId1);
    expect(allocateRes.statusCode).toBe(200);

    const res = adminAstronautLlmChatRequest(astronautId1, 'Give one safety checklist item before liftoff.');
    const body = JSON.parse(res.body.toString());

    expect(res.statusCode).toBe(200);
    expect(body).toEqual({
      messageResponse: expect.any(String)
    });
  });
});
