import { clearRequest, adminAuthRegisterRequest, adminMissionCreateRequest, adminMissionInfoRequest} from './requestHelpers';
import { sampleData } from './sampleData';


describe('clear', () => {
    test('Successfully clears all data from the system', () => {
        const resReg = adminAuthRegisterRequest(
            sampleData.controlUsers[0].email, 
            sampleData.controlUsers[0].password, 
            sampleData.controlUsers[0].nameFirst, 
            sampleData.controlUsers[0].nameLast
        );
        const session = JSON.parse(resReg.body.toString());
        
        const resMis = adminMissionCreateRequest(
            session.controlUserSessionId, 
            sampleData.missions[0].name, 
            sampleData.missions[0].description, 
            sampleData.missions[0].target
        );
        const mission = JSON.parse(resMis.body.toString());

        const clearRes = clearRequest();
        expect(clearRes.statusCode).toBe(200);

        const infoMission = adminMissionInfoRequest(session.controlUserSessionId, mission.missionId);
        expect(infoMission.statusCode).toBe(401);

        const resRegAgain = adminAuthRegisterRequest(
            sampleData.controlUsers[0].email, 
            sampleData.controlUsers[0].password, 
            sampleData.controlUsers[0].nameFirst, 
            sampleData.controlUsers[0].nameLast
        );
        expect(resRegAgain.statusCode).toBe(200);
    });
});