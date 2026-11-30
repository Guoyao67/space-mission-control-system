import {adminAuthRegisterRequest, adminControlUserDetailsRequest, clearRequest} from './requestHelpers';
import { invalidData, sampleData } from './sampleData';
const samples = sampleData.controlUsers[0];

let controlUserSessionId: string;

beforeEach(() => {
  clearRequest();
  const registerRes = adminAuthRegisterRequest(
    samples.email,
    samples.password,
    samples.nameFirst,
    samples.nameLast
  );
  expect(registerRes.statusCode).toBe(200);      
  const registerBody = JSON.parse(registerRes.body.toString());
  controlUserSessionId = registerBody.controlUserSessionId;
});

describe('GET /v1/admin/controluser/details', () => {
  describe('success cases', () => {
    test('returns 200 and user details for a valid session', () => {
      const detailsRes = adminControlUserDetailsRequest(controlUserSessionId);
      expect(detailsRes.statusCode).toBe(200);
      const detailsBody = JSON.parse(detailsRes.body.toString());

      expect(detailsRes.statusCode).toStrictEqual(200);
      expect(detailsBody.user.controlUserId).toEqual(expect.any(Number));
      expect(detailsBody.user.email).toStrictEqual(samples.email);
      expect(detailsBody.user.name).toStrictEqual(`${samples.nameFirst} ${samples.nameLast}`);
      expect(detailsBody.user.numSuccessfulLogins).toStrictEqual(1);
      expect(detailsBody.user.numFailedPasswordsSinceLastLogin).toStrictEqual(0);
    });

  });

  describe('error cases', () => {
    test('returns 401 when controlUserSessionId is empty', () => {
      const res = adminControlUserDetailsRequest(invalidData.emptyString);
      const body = JSON.parse(res.body.toString());
      expect(res.statusCode).toStrictEqual(401);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 401 when controlUserSessionId is invalid', () => {
      const res = adminControlUserDetailsRequest(invalidData.invalidSessionId);
      const body = JSON.parse(res.body.toString());
      expect(res.statusCode).toStrictEqual(401);
      expect(body.error).toEqual(expect.any(String));
    });
  });
});