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
});

describe('Success Tests', () => {
    test('Correct output', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
        missionRes = JSON.parse(resMis.body.toString());
        expect(resMis.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(sampleData.missions[0].target);
        expect(infoBody.description).toBe(sampleData.missions[0].description);
        expect(infoBody.name).toBe(sampleData.missions[0].name);
        expect(infoBody.assignedAstronauts).toEqual([]);

    });

    test('Successful for multiple mission creation', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
        missionRes = JSON.parse(resMis.body.toString());
        expect(resMis.statusCode).toBe(200);
        const resMis2 = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].description, sampleData.missions[1].target);
        const missionRes2 = JSON.parse(resMis2.body.toString());
        expect(resMis2.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(sampleData.missions[0].target);
        expect(infoBody.description).toBe(sampleData.missions[0].description);
        expect(infoBody.name).toBe(sampleData.missions[0].name);
        expect(infoBody.assignedAstronauts).toEqual([]);
        const info2 = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes2.missionId);
        expect(info2.statusCode).toBe(200);
        const infoBody2 = JSON.parse(info2.body.toString());
        expect(infoBody2.missionId).toBe(missionRes2.missionId);
        expect(infoBody2.target).toBe(sampleData.missions[1].target);
        expect(infoBody2.description).toBe(sampleData.missions[1].description);
        expect(infoBody2.name).toBe(sampleData.missions[1].name);
        expect(infoBody2.assignedAstronauts).toEqual([]);
    });

    test('Correct output (empty target)', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, '');
        missionRes = JSON.parse(resMis.body.toString());
        expect(resMis.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe('');
        expect(infoBody.description).toBe(sampleData.missions[0].description);
        expect(infoBody.name).toBe(sampleData.missions[0].name);
        expect(infoBody.assignedAstronauts).toEqual([]);

    });

    test('Correct output (empty description)', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, '', sampleData.missions[0].target);
        missionRes = JSON.parse(resMis.body.toString());
        expect(resMis.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(sampleData.missions[0].target);
        expect(infoBody.description).toBe('');
        expect(infoBody.name).toBe(sampleData.missions[0].name);
        expect(infoBody.assignedAstronauts).toEqual([]);

    });

});
describe('Expected Errors', () => {
    test('Invalid sessionId', () => {
        const resMis = adminMissionCreateRequest(invalidData.invalidSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
        expect(resMis.statusCode).toBe(401);
        expect(JSON.parse(resMis.body.toString())).toHaveProperty('error');
    });

    test('Invalid name (contain illegal character)', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, invalidData.missionInvalid, sampleData.missions[0].description, sampleData.missions[0].target);
        expect(resMis.statusCode).toBe(400);
        expect(JSON.parse(resMis.body.toString())).toHaveProperty('error');
    });

    test('Invalid name (name too long)', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, invalidData.missionNameLong, sampleData.missions[0].description, sampleData.missions[0].target);
        expect(resMis.statusCode).toBe(400);
        expect(JSON.parse(resMis.body.toString())).toHaveProperty('error');
    });

    test('Invalid name (name too short)', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, invalidData.missionNameShort, sampleData.missions[0].description, sampleData.missions[0].target);
        expect(resMis.statusCode).toBe(400);
        expect(JSON.parse(resMis.body.toString())).toHaveProperty('error');
    });

    test('Name already used', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, sampleData.missions[0].target);
        expect(resMis.statusCode).toBe(200);
        const resMis2 = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[1].description, sampleData.missions[1].target);
        expect(resMis2.statusCode).toBe(400);
        expect(JSON.parse(resMis2.body.toString())).toHaveProperty('error');
    });

    test('Description too long', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, invalidData.missionDesLong, sampleData.missions[0].target);
        expect(resMis.statusCode).toBe(400);
        expect(JSON.parse(resMis.body.toString())).toHaveProperty('error');
    });

    test('Target too long', () => {
        const resMis = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[0].name, sampleData.missions[0].description, invalidData.missionTargetLong);
        expect(resMis.statusCode).toBe(400);
        expect(JSON.parse(resMis.body.toString())).toHaveProperty('error');
    });




});