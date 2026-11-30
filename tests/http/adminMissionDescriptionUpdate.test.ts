import config from '../../src/config.json';
import { clearRequest, adminAuthRegisterRequest,adminMissionCreateRequest, adminMissionDescriptionUpdateRequest, adminMissionInfoRequest} from './requestHelpers';
import { LoginResponse, MissionIdResponse } from '../../src/type';
import { invalidData, sampleData } from './sampleData';


let sessionRes: LoginResponse;
let missionRes: MissionIdResponse;

beforeEach(() => {
    clearRequest();
    const resReg = adminAuthRegisterRequest(sampleData.controlUsers[0].email, sampleData.controlUsers[0].password, sampleData.controlUsers[0].nameFirst, sampleData.controlUsers[0].nameLast);
    sessionRes = JSON.parse(resReg.body.toString());
    expect(resReg.statusCode).toBe(200);
    const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
    missionRes = JSON.parse(resMis.body.toString());
    expect(resMis.statusCode).toBe(200);
});

describe('Success Tests', () => {
    test('Correct output', () => {
        const newDes = 'This is a new Description';
        const res = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newDes);
        expect(res.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.description).toBe(newDes);
    });

    test('Datastore modification', () => {
        
        const res = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, sampleData.repeat.newDes);
        expect(res.statusCode).toBe(200);
        const res2 = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, sampleData.repeat.newDes2);
        expect(res2.statusCode).toBe(200);
        const res3 = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, sampleData.repeat.newDes3);
        expect(res3.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.description).toBe(sampleData.repeat.newDes3);
    });

    test('Description too short', () => {
        const newDes = invalidData.emptyString;
        const res = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newDes);
        expect(res.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.description).toBe(newDes);
    });
});
describe('Expected Errors', () => {
    test('Description too long', () => {
        const newDes = invalidData.missionDesLong;
        const res = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newDes);
        expect(res.statusCode).toBe(400);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.description).toBe(sampleData.missions[0].description);
    });

    test('Invalid ControlUserSessionId', () => {
        const newDes = 'New Description';
        const res = adminMissionDescriptionUpdateRequest('invalid-session-id', missionRes.missionId, newDes);
        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('Empty ControlUserSessionId', () => {
        const newDes = sampleData.repeat.newDes;
        const res = adminMissionDescriptionUpdateRequest(invalidData.emptyString, missionRes.missionId, newDes);
        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('controlUser not a valid user', () => {
        const resReg2 = adminAuthRegisterRequest(sampleData.controlUsers[1].email, sampleData.controlUsers[1].password, sampleData.controlUsers[1].nameFirst, sampleData.controlUsers[1].nameLast);
        const sessionRes2 = JSON.parse(resReg2.body.toString());
        expect(resReg2.statusCode).toBe(200);
        const resMis2 = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].description, sampleData.missions[1].target);
        expect(resMis2.statusCode).toBe(200);

        const newDes = sampleData.repeat.newDes;
        const res = adminMissionDescriptionUpdateRequest(sessionRes2.controlUserSessionId, missionRes.missionId, newDes);
        expect(res.statusCode).toBe(403);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('Invalid missionId', () => {
        const newDes = sampleData.repeat.newDes;
        const res = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, invalidData.invalidId, newDes);
        expect(res.statusCode).toBe(403);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('Description must be string (400)', () => {
        const res = adminMissionDescriptionUpdateRequest(
          sessionRes.controlUserSessionId,
          missionRes.missionId,
          123 as unknown as string
        );
        expect(res.statusCode).toBe(400);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });


});