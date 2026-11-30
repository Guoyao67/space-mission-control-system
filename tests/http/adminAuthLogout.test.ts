import request from 'sync-request';
import config from '../../src/config.json';
import { adminAuthLoginRequest, adminAuthLogoutRequest, clearRequest, adminAuthRegisterRequest} from './requestHelpers';
import { LoginResponse } from '../../src/type';
import { invalidData, sampleData } from './sampleData';


const port = config.port;
const url = config.url;

const SERVER_URL = `${url}:${port}`;

const sampleUser = sampleData.controlUsers[0];

let reg1: LoginResponse, reg2: LoginResponse;

beforeEach(() => {
    clearRequest();
    
    reg1 = JSON.parse(adminAuthRegisterRequest(sampleUser.email, sampleUser.password, sampleUser.nameFirst, sampleUser.nameLast).body.toString());
    reg2 = JSON.parse(adminAuthLoginRequest(sampleUser.email,sampleUser.password).body.toString());
});

describe('Success Tests', () => {
    test('Correct output', () => {
        const res1 = adminAuthLogoutRequest(reg1.controlUserSessionId);

        expect(res1.statusCode).toBe(200);
        expect(JSON.parse(res1.body.toString())).toEqual({});

        const res2 = adminAuthLogoutRequest(reg2.controlUserSessionId);

        expect(res2.statusCode).toBe(200);
        expect(JSON.parse(res2.body.toString())).toEqual({});
    });
    test('Datastore modification', () => {
        adminAuthLogoutRequest(reg1.controlUserSessionId);
        const secondTry = adminAuthLogoutRequest(reg1.controlUserSessionId);
        
        expect(secondTry.statusCode).toBe(401); 
        expect(JSON.parse(secondTry.body.toString())).toHaveProperty('error');
    });
});
describe('Expected Errors', () => {
    test('Invalid sessionId', () => {
        const res = adminAuthLogoutRequest(invalidData.invalidSessionId);

        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });
    test('Empty SessionId', () => {
        const res = adminAuthLogoutRequest(invalidData.emptyString);

        expect(res.statusCode).toBe(401);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });
    test('Already logged out', () => {
        adminAuthLogoutRequest(reg2.controlUserSessionId);
        const secondTry = adminAuthLogoutRequest(reg2.controlUserSessionId);
        
        expect(secondTry.statusCode).toBe(401); 
        expect(JSON.parse(secondTry.body.toString())).toHaveProperty('error');
    })

});