import request from 'sync-request';
import config from '../../src/config.json';
import { adminAuthLoginRequest, clearRequest, adminAuthRegisterRequest, adminAuthLogoutRequest, adminControlUserDetailsRequest} from './requestHelpers';
import { getUserId } from '../../src/helperFunction';
import { LoginResponse } from '../../src/type';
import { invalidData, sampleData } from './sampleData';
import { isDataView } from 'util/types';




const port = config.port;
const url = config.url;

const SERVER_URL = `${url}:${port}`;

const sampleUser = sampleData.controlUsers[0];

let sessionRes: LoginResponse;

beforeEach(() => {
    clearRequest();
    const res = adminAuthRegisterRequest(sampleUser.email, sampleUser.password, sampleUser.nameFirst, sampleUser.nameLast);
    sessionRes = JSON.parse(res.body.toString());
    expect(res.statusCode).toBe(200);
});

describe('Success Tests', () => {
    test('Correct output', () => {
        const res1 = adminAuthLoginRequest(sampleUser.email, sampleUser.password);
        expect(res1.statusCode).toBe(200);

        const sessionId2: string = JSON.parse(res1.body.toString()).controlUserSessionId;
        expect(sessionId2).toEqual(expect.any(String));
        const id1 = adminControlUserDetailsRequest(sessionRes.controlUserSessionId);
        const id2 = adminControlUserDetailsRequest(sessionId2);
        expect(JSON.parse(id1.body.toString())).toEqual(JSON.parse(id2.body.toString()));
    });

    test('Datastore modification', () => {
        const loginRes = adminAuthLoginRequest(sampleUser.email, sampleUser.password);
        expect(loginRes.statusCode).toBe(200);
        const { controlUserSessionId } = JSON.parse(loginRes.body.toString());

        const logoutRes = adminAuthLogoutRequest(controlUserSessionId);
        expect(logoutRes.statusCode).toBe(200);
        expect(JSON.parse(logoutRes.body.toString())).toEqual({});

        const userDetailsRes = adminControlUserDetailsRequest(controlUserSessionId);
        expect(userDetailsRes.statusCode).toBe(401);
        expect(JSON.parse(userDetailsRes.body.toString())).toHaveProperty('error');
    });
});
describe('Expected Errors', () => {
    test('Invalid password', () => {
        const res = adminAuthLoginRequest(sampleUser.email, invalidData.passwordWrong);
        
        expect(res.statusCode).toBe(400);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');
    });
    test('Invalid email', () => {
        const res = adminAuthLoginRequest(invalidData.emailWrong, sampleUser.password);
        
        expect(res.statusCode).toBe(400);
        expect(JSON.parse(res.body.toString())).toHaveProperty('error');       
    });

});