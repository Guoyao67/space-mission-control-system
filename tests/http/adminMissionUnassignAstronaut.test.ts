import { adminAstronautAllocateRequest, adminLaunchCreateRequest, adminLaunchVehicleCreateRequest } from '../httpNew/requestHelpers';
import { sampleLaunch1, sampleLaunchVehicle1 } from '../httpNew/sampleTestData';
import {
  clearRequest,
  adminAuthRegisterRequest,
  adminMissionCreateRequest,
  adminAstronautCreateRequest,
  adminAstronautAssignAstronautRequest,
  adminMissionUnassignAstronautRequest,
} from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

//import { sampleData } from './sampleData';

let controlUserSessionId: string;
let missionId: number;
let astronautId: number;

describe('DELETE /v1/admin/mission/:missionid/assign/:astronautid', () => {
  beforeEach(() => {
    clearRequest();
    const regRes = adminAuthRegisterRequest(sampleData.controlUsers[0].email, sampleData.controlUsers[0].password, sampleData.controlUsers[0].nameFirst, sampleData.controlUsers[0].nameLast);
    expect(regRes.statusCode).toBe(200);
    const regBody = JSON.parse(regRes.body.toString());
    controlUserSessionId = regBody.controlUserSessionId;

    const missionRes = adminMissionCreateRequest(controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
    expect(missionRes.statusCode).toBe(200);
    const missionBody = JSON.parse(missionRes.body.toString());
    missionId = missionBody.missionId;

    const astroRes = adminAstronautCreateRequest(controlUserSessionId, sampleData.astronauts[0].nameFirst, sampleData.astronauts[0].nameLast, sampleData.astronauts[0].rank, sampleData.astronauts[0].age, sampleData.astronauts[0].weight, sampleData.astronauts[0].height);
    expect(astroRes.statusCode).toBe(200);
    const astroBody = JSON.parse(astroRes.body.toString());
    astronautId = astroBody.astronautId;

  });

  test('success: unassign astronaut from mission', () => {
    
    const assignRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(assignRes.statusCode).toBe(200);
    expect(JSON.parse(assignRes.body.toString())).toEqual({});

    const unassignRes = adminMissionUnassignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(unassignRes.statusCode).toBe(200);
    expect(JSON.parse(unassignRes.body.toString())).toEqual({});
  });

  test('error 401: controlUserSessionId is empty', () => {
    const assignRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(assignRes.statusCode).toBe(200);
    expect(JSON.parse(assignRes.body.toString())).toEqual({});
    const res = adminMissionUnassignAstronautRequest(invalidData.emptyString, missionId, astronautId);
    expect(res.statusCode).toBe(401);

    const body = JSON.parse(res.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });

  test('error 401: controlUserSessionId is invalid', () => {
    const assignRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(assignRes.statusCode).toBe(200);
    expect(JSON.parse(assignRes.body.toString())).toEqual({});
    const res = adminMissionUnassignAstronautRequest(invalidData.invalidSessionId, missionId, astronautId);
    expect(res.statusCode).toBe(401);

    const body = JSON.parse(res.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });

  test('error 403: mission does not belong to this user', () => {
    const assignRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(assignRes.statusCode).toBe(200);
    expect(JSON.parse(assignRes.body.toString())).toEqual({});

    const regB = adminAuthRegisterRequest(sampleData.controlUsers[1].email, sampleData.controlUsers[1].password, sampleData.controlUsers[1].nameFirst, sampleData.controlUsers[1].nameLast);
    const sessionB = JSON.parse(regB.body.toString()).controlUserSessionId;

    const res = adminMissionUnassignAstronautRequest(sessionB, missionId, astronautId);
    expect(res.statusCode).toBe(403);

    const body = JSON.parse(res.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });

  test('error 400: astronautId does not exist', () => {

    const res = adminMissionUnassignAstronautRequest(controlUserSessionId, missionId, invalidData.invalidId);
    expect(res.statusCode).toBe(400);

    const body = JSON.parse(res.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });

  test('error 400: astronaut is not assigned to this mission', () => {
  
    const res = adminMissionUnassignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(res.statusCode).toBe(400);

    const body = JSON.parse(res.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });

  test('error 400: astronaut already unassigned', () => {

    const assignRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(assignRes.statusCode).toBe(200);

    const unassign1 = adminMissionUnassignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(unassign1.statusCode).toBe(200);

    const unassign2 = adminMissionUnassignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(unassign2.statusCode).toBe(400);

    const body = JSON.parse(unassign2.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });

  test('error 403: specified missionId does not exist', () => {
    const res = adminMissionUnassignAstronautRequest(controlUserSessionId, invalidData.invalidId, astronautId);
    expect(res.statusCode).toBe(403);

    const body = JSON.parse(res.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });

  test('error 400: astronaut is allocated to a launch', () => {
    // 1. Assign astronaut to the mission first
    const assignRes = adminAstronautAssignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(assignRes.statusCode).toBe(200);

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
    expect(lvRes.statusCode).toBe(200);
    const launchVehicleId = JSON.parse(lvRes.body.toString()).launchVehicleId;

    const launchRes = adminLaunchCreateRequest(controlUserSessionId, missionId, {
      ...sampleLaunch1,
      launchVehicleId: launchVehicleId,
    });
    expect(launchRes.statusCode).toBe(200);
    const launchId = JSON.parse(launchRes.body.toString()).launchId;

    const allocateRes = adminAstronautAllocateRequest(controlUserSessionId, missionId, launchId, astronautId);
    expect(allocateRes.statusCode).toBe(200);

    const res = adminMissionUnassignAstronautRequest(controlUserSessionId, missionId, astronautId);
    expect(res.statusCode).toBe(400);

    const body = JSON.parse(res.body.toString());
    expect(body).toEqual({ error: expect.any(String) });
  });
});