import { adminAuthRegisterRequest, adminMissionCreateRequest, adminMissionListRequest, adminMissionTransferRequest, clearRequest} from './requestHelpers';
import { invalidData, sampleData } from './sampleData';
import { LoginResponse, MissionIdResponse, ListRes } from '../../src/type';
// also need the following request helpers:
//  - adminAuthRegister
//  - adminMissionCreate
//  - adminMissionList
//  - clear

let sessionRes1:LoginResponse;
let sessionRes2: LoginResponse;
let missionRes1: MissionIdResponse; 
let missionRes2: MissionIdResponse;
let missionRes3: MissionIdResponse;

beforeEach(() => {
    // call clearRequest() to reset the state
    clearRequest();
    // call adminAuthRegisterRequest() with sample data for User 1 to create a sample User 1
    const resReg1 = adminAuthRegisterRequest(sampleData.controlUsers[0].email, sampleData.controlUsers[0].password, sampleData.controlUsers[0].nameFirst, sampleData.controlUsers[0].nameLast);
    sessionRes1 = JSON.parse(resReg1.body.toString());
    expect(resReg1.statusCode).toBe(200);
    // call adminAuthRegisterRequest() with sample data for User 2 to create a sample User 2
    const resReg2 = adminAuthRegisterRequest(sampleData.controlUsers[1].email, sampleData.controlUsers[1].password, sampleData.controlUsers[1].nameFirst, sampleData.controlUsers[1].nameLast);
    sessionRes2 = JSON.parse(resReg2.body.toString());
    expect(resReg2.statusCode).toBe(200);
    // call adminMissionCreateRequest() with sample data for Mission 1 to create a sample Mission 1 for User 1
    const resMis1 = adminMissionCreateRequest(sessionRes1.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
    expect(resMis1.statusCode).toBe(200); 
    missionRes1 = JSON.parse(resMis1.body.toString());
    // call adminMissionCreateRequest() with sample data for Mission 2 to create a sample Mission 2 for User 1
    const resMis2 = adminMissionCreateRequest(sessionRes1.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].description, sampleData.missions[1].target);
    expect(resMis2.statusCode).toBe(200); 
    missionRes2 = JSON.parse(resMis2.body.toString());
    // call adminMissionCreateRequest() with sample data for Mission 1 to create a sample Mission 3 for User 2
    const resMis3 = adminMissionCreateRequest(sessionRes2.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
    expect(resMis3.statusCode).toBe(200); 
    missionRes3 = JSON.parse(resMis3.body.toString());
});
// skipping these tests for now
describe('Success Tests', () => {
    test('Correct output', () => {
        // call adminMissionTransfer to transfer Mission 2 from User 1 to User 2
        // expect empty output {}
        const res = adminMissionTransferRequest(sessionRes1.controlUserSessionId, missionRes2.missionId, sampleData.controlUsers[1].email);
        expect(JSON.parse(res.body.toString())).toEqual({});
        expect(res.statusCode).toBe(200);
    });
    test('Datastore modification', () => {
        // call adminMissionTransfer to transfer Mission 2 from User 1 to User 2
        const res = adminMissionTransferRequest(sessionRes1.controlUserSessionId, missionRes2.missionId, sampleData.controlUsers[1].email);
        expect(JSON.parse(res.body.toString())).toEqual({});
        expect(res.statusCode).toBe(200);
        const result = adminMissionListRequest(sessionRes2.controlUserSessionId);
        expect(result.statusCode).toBe(200);
        // call adminMissionListRequest() for User 2
        const list = JSON.parse(result.body.toString());
        expect(list.missions.length).toBe(2);
        const exists = list.missions.some((m: ListRes) => m.missionId === missionRes2.missionId);
        expect(exists).toBe(true);
        // expect User 2 to now have 2 missions with the second mission having a missionid to the original Mission 2 from User 1
        const result1 = adminMissionListRequest(sessionRes1.controlUserSessionId);
        expect(result1.statusCode).toBe(200);
        // call adminMissionListRequest() for User 2
        const list1 = JSON.parse(result1.body.toString());
        expect(list1.missions.length).toBe(1);
    });
});
// skipping these tests for now
describe('Expected Errors', () => {
    test('ControlUserSessionId is empty', () => {
        // call adminMissionTransfer with an empty controlUserSessionId
        // expect the response body to equal {error: expect.any(String)}
        // expect the response status code to have a status of 401.
        const res = adminMissionTransferRequest(invalidData.emptyString, missionRes2.missionId, sampleData.controlUsers[1].email);
        expect(JSON.parse(res.body.toString())).toEqual({error: expect.any(String)});
        expect(res.statusCode).toBe(401);
    });
    test('ControlUserSessionId is invalid', () => {
        // call adminMissionTransfer with an invalid controlUserSessionId (concatenate User 1 controlUserSessionId and User 2 controlUserSessionId)
        // expect the response body to equal {error: expect.any(String)}
        // expect the response status code to have a status of 401.
        const res = adminMissionTransferRequest(sessionRes1.controlUserSessionId + sessionRes2.controlUserSessionId, missionRes2.missionId, sampleData.controlUsers[1].email);
        expect(JSON.parse(res.body.toString())).toEqual({error: expect.any(String)});
        expect(res.statusCode).toBe(401);
    });
    test('missionid is invalid', () => {
        // call adminMissionTransfer with empty missionid
        // expect the response body to equal {error: expect.any(String)}
        // expect the response status code to have a status of 403.
        const res = adminMissionTransferRequest(sessionRes1.controlUserSessionId, invalidData.invalidId, sampleData.controlUsers[1].email);
        expect(JSON.parse(res.body.toString())).toEqual({error: expect.any(String)});
        expect(res.statusCode).toBe(403);
    });
    test('Mission does not belong to this User', () => {
        // call adminMissionTransfer with Mission 2 missionid but for User 2 controlUserSessionId.
        // expect the response body to equal {error: expect.any(String)}
        // expect the response status code to have a status of 403.
        const res = adminMissionTransferRequest(sessionRes2.controlUserSessionId, missionRes2.missionId, sampleData.controlUsers[0].email);
        expect(JSON.parse(res.body.toString())).toEqual({error: expect.any(String)});
        expect(res.statusCode).toBe(403);
    });
    
    test('userEmail is not a real control user', () => {
        // call adminMissionTransfer with an email not in the system
        // expect the response body to equal {error: expect.any(String)}
        // expect the response status code to have a status of 400.
        const res = adminMissionTransferRequest(sessionRes1.controlUserSessionId, missionRes2.missionId, invalidData.emailWrong);
        expect(JSON.parse(res.body.toString())).toEqual({error: expect.any(String)});
        expect(res.statusCode).toBe(400);
    });
    test('userEmail is the current logged in control user', () => {
        // call adminMissionTransfer with Mission 2 for User 1 to User 1
        // expect the response body to equal {error: expect.any(String)}
        // expect the response status code to have a status of 400.
        const res = adminMissionTransferRequest(sessionRes1.controlUserSessionId, missionRes2.missionId, sampleData.controlUsers[0].email);
        expect(JSON.parse(res.body.toString())).toEqual({error: expect.any(String)});
        expect(res.statusCode).toBe(400);
    });
    test('missionId refers to a space mission that has a name that is already used by the target user', () => {
        // create Mission 4 using Sample Mission 2 for User 2
        // call adminMissionTransfer with Mission 2 to User 2.
        // expect the response body to equal {error: expect.any(String)}
        // expect the response status code to have a status of 400.
        const resMis4 = adminMissionCreateRequest(sessionRes2.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].description, sampleData.missions[1].target);
        expect(resMis4.statusCode).toBe(200); 
        const res = adminMissionTransferRequest(sessionRes2.controlUserSessionId, missionRes2.missionId, sampleData.controlUsers[1].email);
        expect(JSON.parse(res.body.toString())).toEqual({error: expect.any(String)});
        expect(res.statusCode).toBe(400);
    });
});
