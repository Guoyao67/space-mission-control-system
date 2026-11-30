import { adminAstronautAssignAstronautRequest, adminAstronautCreateRequest, adminAuthRegisterRequest, adminMissionCreateRequest, adminMissionInfoRequest, adminMissionListRequest, adminMissionTransferRequest, clearRequest} from './requestHelpers';
import { sampleData, invalidData } from './sampleData';
import { LoginResponse, MissionIdResponse } from '../../src/type';
// also need the following request helpers:
//  - adminAuthRegister
//  - adminMissionCreate
//  - adminMissionList
//  - clear


let sessionRes1:LoginResponse;
let missionRes1: MissionIdResponse; 
let astronautRes1: { astronautId: number };

beforeEach(() => {
    // call clearRequest() to reset the state
    clearRequest();
    const resReg1 = adminAuthRegisterRequest(sampleData.controlUsers[0].email, sampleData.controlUsers[0].password, sampleData.controlUsers[0].nameFirst, sampleData.controlUsers[0].nameLast);
    sessionRes1 = JSON.parse(resReg1.body.toString());
    expect(resReg1.statusCode).toBe(200);
    const resMis1 = adminMissionCreateRequest(sessionRes1.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
    expect(resMis1.statusCode).toBe(200); 
    missionRes1 = JSON.parse(resMis1.body.toString());
    const resAst = adminAstronautCreateRequest(sessionRes1.controlUserSessionId, sampleData.astronauts[0].nameFirst, sampleData.astronauts[0].nameLast, sampleData.astronauts[0].rank, sampleData.astronauts[0].age, sampleData.astronauts[0].weight, sampleData.astronauts[0].height);
    expect(resAst.statusCode).toBe(200); 
    astronautRes1 = JSON.parse(resAst.body.toString());
});

describe('Success Tests', () => {
    test('Correct output', () => {
        // call adminMissionTransfer to transfer Mission 2 from User 1 to User 2
        // expect empty output {}
        const res = adminAstronautAssignAstronautRequest(sessionRes1.controlUserSessionId, missionRes1.missionId, astronautRes1.astronautId);
        expect(JSON.parse(res.body.toString())).toEqual({});
        expect(res.statusCode).toBe(200);
    });
    test('Datastore modification', () => {
    const res = adminAstronautAssignAstronautRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId,
        astronautRes1.astronautId
    );
    expect(JSON.parse(res.body.toString())).toEqual({});
    expect(res.statusCode).toBe(200);

    const result = adminMissionInfoRequest(
        sessionRes1.controlUserSessionId,
        missionRes1.missionId
    );
    expect(result.statusCode).toBe(200);

    const info = JSON.parse(result.body.toString());

    expect(info.assignedAstronauts.length).toBe(1);
    expect(info.assignedAstronauts[0]).toEqual({
        astronautId: astronautRes1.astronautId,
        designation:
            sampleData.astronauts[0].rank + ' ' +
            sampleData.astronauts[0].nameFirst + ' ' +
            sampleData.astronauts[0].nameLast
    });
});
});

describe('Expected Errors', () => {
    test('ControlUserSessionId is empty', () => {
        const res = adminAstronautAssignAstronautRequest(invalidData.emptyString, missionRes1.missionId, astronautRes1.astronautId);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        expect(res.statusCode).toBe(401);
    });

    test('ControlUserSessionId is invalid', () => {
        const res = adminAstronautAssignAstronautRequest(sessionRes1.controlUserSessionId + invalidData.invalidSessionId, missionRes1.missionId, astronautRes1.astronautId);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        expect(res.statusCode).toBe(401);
    });

    test('Mission does not belong to this User', () => {
        const resReg2 = adminAuthRegisterRequest(sampleData.controlUsers[1].email, sampleData.controlUsers[1].password, sampleData.controlUsers[1].nameFirst, sampleData.controlUsers[1].nameLast);
        const sessionRes2 = JSON.parse(resReg2.body.toString());
        expect(resReg2.statusCode).toBe(200);
        const resMis2 = adminMissionCreateRequest(sessionRes2.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].description, sampleData.missions[1].target);
        expect(resMis2.statusCode).toBe(200);
        const missionRes2 = JSON.parse(resMis2.body.toString());

        const res = adminAstronautAssignAstronautRequest(sessionRes1.controlUserSessionId, missionRes2.missionId, astronautRes1.astronautId);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        expect(res.statusCode).toBe(403);
    });

    test('MissionId is invalid', () => {
        const res = adminAstronautAssignAstronautRequest(sessionRes1.controlUserSessionId, invalidData.invalidId, astronautRes1.astronautId);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        expect(res.statusCode).toBe(403);
    });

});