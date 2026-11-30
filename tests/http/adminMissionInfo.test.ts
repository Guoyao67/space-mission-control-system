import config from '../../src/config.json';
import { clearRequest, adminAuthRegisterRequest, adminMissionCreateRequest, adminMissionTargetUpdateRequest, adminMissionInfoRequest, adminAstronautCreateRequest, adminMissionDescriptionUpdateRequest, adminAstronautAssignAstronautRequest} from './requestHelpers';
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
    test('Correct output (without astronaut)', () => {        
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(sampleData.missions[0].target);
        expect(infoBody.description).toBe(sampleData.missions[0].description);
        expect(infoBody.name).toBe(sampleData.missions[0].name);
        expect(infoBody.assignedAstronauts).toEqual([]);
    });

    test('Correct output (with new astronaut)', () => {   
        
        const resAst = adminAstronautCreateRequest(sessionRes.controlUserSessionId, sampleData.astronauts[0].nameFirst, sampleData.astronauts[0].nameLast, sampleData.astronauts[0].rank, sampleData.astronauts[0].age, sampleData.astronauts[0].weight, sampleData.astronauts[0].height);   
        expect(resAst.statusCode).toBe(200);
        const astronautId = JSON.parse(resAst.body.toString()).astronautId;
        const resAssign = adminAstronautAssignAstronautRequest(sessionRes.controlUserSessionId, missionRes.missionId, astronautId);
        expect(resAssign.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(sampleData.missions[0].target);
        expect(infoBody.description).toBe(sampleData.missions[0].description);
        expect(infoBody.name).toBe(sampleData.missions[0].name);
        expect(infoBody.assignedAstronauts[0].astronautId).toBe(astronautId);
        expect(infoBody.assignedAstronauts[0].designation).toBe(`${sampleData.astronauts[0].rank} ${sampleData.astronauts[0].nameFirst} ${sampleData.astronauts[0].nameLast}`);
        
    });


    test('Datastore modification', () => {
        const newTar = sampleData.repeat.newDes;
        const newDes = sampleData.repeat.newDes2;
        const newTarLast = sampleData.repeat.newDes3;
        const res = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTar);
        expect(res.statusCode).toBe(200);
        const res2 = adminMissionDescriptionUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newDes);
        expect(res2.statusCode).toBe(200);
        const res3 = adminMissionTargetUpdateRequest(sessionRes.controlUserSessionId, missionRes.missionId, newTarLast);
        expect(res3.statusCode).toBe(200);
        const info = adminMissionInfoRequest(sessionRes.controlUserSessionId, missionRes.missionId);
        expect(info.statusCode).toBe(200);
        const infoBody = JSON.parse(info.body.toString());
        expect(infoBody.missionId).toBe(missionRes.missionId);
        expect(infoBody.target).toBe(newTarLast);
        expect(infoBody.description).toBe(newDes);

    });

});
describe('Expected Errors', () => {
    test('Invalid ControlUserSessionId (not exist)', () => {
        const res = adminMissionInfoRequest(invalidData.invalidSessionId, missionRes.missionId);
        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('Invalid ControlUserSessionId (emptty)', () => {
        const res = adminMissionInfoRequest(invalidData.emptyString, missionRes.missionId);
        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('controlUser not a owner of user', () => {
        const resReg2 = adminAuthRegisterRequest(sampleData.controlUsers[1].email, sampleData.controlUsers[1].password, sampleData.controlUsers[1].nameFirst, sampleData.controlUsers[1].nameLast);
        const sessionRes2 = JSON.parse(resReg2.body.toString());
        expect(resReg2.statusCode).toBe(200);
        const resMis2 = adminMissionCreateRequest(sessionRes.controlUserSessionId, sampleData.missions[1].name, sampleData.missions[1].target, sampleData.missions[1].target);
        expect(resMis2.statusCode).toBe(200);

        const res = adminMissionInfoRequest(sessionRes2.controlUserSessionId, missionRes.missionId);
        expect(res.statusCode).toBe(403);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })

    test('Invalid missionId', () => {
        const res = adminMissionInfoRequest(sessionRes.controlUserSessionId, invalidData.invalidId);
        expect(res.statusCode).toBe(403);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    })


});