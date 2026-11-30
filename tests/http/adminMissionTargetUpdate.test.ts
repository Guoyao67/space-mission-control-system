import config from '../../src/config.json';
import { clearRequest, adminAuthRegisterRequest, adminMissionCreateRequest, adminMissionTargetUpdateRequest, adminMissionInfoRequest} from './requestHelpers';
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
        const newTar = sampleData.repeat.newTar;
        const res = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTar);
        expect(res.statusCode).toBe(200);
        
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(newTar);
    });

    test('Datastore modification', () => {
        const newTar = sampleData.repeat.newTar;
        const newTar2 = sampleData.repeat.newTar2;
        const newTar3 = sampleData.repeat.newTar3;
        const res = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTar);
        expect(res.statusCode).toBe(200);
        const res2 = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTar2);
        expect(res2.statusCode).toBe(200);
        const res3 = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTar3);
        expect(res3.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(newTar3);
    });

    test('target too short', () => {
        const newTar = invalidData.emptyString;
        const res = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTar);
        expect(res.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(newTar);
    });
});
describe('Expected Errors', () => {
    test('target too long', () => {
        const newTar = invalidData.missionTargetLong;
        const res = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTar);
        expect(res.statusCode).toBe(400);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(sampleData.missions[0].target);
    });

    test('Invalid ControlUserSessionId', () => {
        const res = adminMissionTargetUpdateRequest(invalidData.invalidSessionId, missionRes.missionId, sampleData.repeat.newTar);
        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('Empty ControlUserSessionId', () => {
        const res = adminMissionTargetUpdateRequest(invalidData.emptyString, missionRes.missionId, sampleData.repeat.newTar);
        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('controlUser not a valid user', () => {
        const resReg2 = adminAuthRegisterRequest(sampleData.controlUsers[1].email, sampleData.controlUsers[1].password, sampleData.controlUsers[1].nameFirst, sampleData.controlUsers[1].nameLast);
        const sessionRes2 = JSON.parse(resReg2.body.toString());
        expect(resReg2.statusCode).toBe(200);
        const resMis2 = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].description, sampleData.missions[1].target);
        expect(resMis2.statusCode).toBe(200);

        const res = adminMissionTargetUpdateRequest(sessionRes2.controlUserSessionId, missionRes.missionId, sampleData.repeat.newTar);
        expect(res.statusCode).toBe(403);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('Invalid missionId', () => {
        const res = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, invalidData.invalidId, sampleData.repeat.newTar);
        expect(res.statusCode).toBe(403);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })


});