import { adminAuthRegisterRequest, clearRequest } from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

beforeEach(() => {
  clearRequest();
});
const samples = sampleData.controlUsers[0];

describe('POST /v1/admin/auth/register', () => {
  describe('success cases', () => {
    test('successfully registers a user with valid input', () => {
      const res = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        samples.nameFirst,
        samples.nameLast
      )
      const body = JSON.parse(res.body.toString());
      expect(res.statusCode).toStrictEqual(200);
      expect(body.controlUserSessionId).toEqual(expect.any(String));
    })
    
  });

  describe('error cases', () => {
    test('returns 400 when email is already used', () => {
      const res1 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        samples.nameFirst,
        samples.nameLast
        ); 
      const res2 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        samples.nameFirst,
        samples.nameLast
      )
      const body = JSON.parse(res2.body.toString());
      expect(res2.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when email format is invalid', () => {
      const res3 = adminAuthRegisterRequest(
        invalidData.emailInvalid,
        samples.password,
        samples.nameFirst,
        samples.nameLast
      ); 
      const body = JSON.parse(res3.body.toString());
      expect(res3.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when password is too short', () => {
      const res4 = adminAuthRegisterRequest(
        samples.email,
        invalidData.passwordShort,
        samples.nameFirst,
        samples.nameLast
      ); 
      const body = JSON.parse(res4.body.toString());
      expect(res4.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when password has no number', () => {
      const res5 = adminAuthRegisterRequest(
        samples.email,
        invalidData.passwordLetter,
        samples.nameFirst,
        samples.nameLast
      ); 
      const body = JSON.parse(res5.body.toString());
      expect(res5.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
  });
    test('returns 400 when password has no letter', () => {
      const res6 = adminAuthRegisterRequest(
        samples.email,
        invalidData.passwordInvalid,
        samples.nameFirst,
        samples.nameLast
      ); 
      const body = JSON.parse(res6.body.toString());
      expect(res6.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
  });
    test('returns 400 when first name is too short', () => {
      const res7 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        invalidData.nameShort,
        samples.nameLast
      ); 
      const body = JSON.parse(res7.body.toString());
      expect(res7.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when first name is too long', () => {
      const res8 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        invalidData.nameLong,
        samples.nameLast
      ); 
      const body = JSON.parse(res8.body.toString());
      expect(res8.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when first name is invalid', () => {
      const res9 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        invalidData.nameNumber,
        samples.nameLast
      ); 
      const body = JSON.parse(res9.body.toString());
      expect(res9.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when last name is too short', () => {
      const res10 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        samples.nameFirst,
        invalidData.nameShort
      ); 
      const body = JSON.parse(res10.body.toString());
      expect(res10.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when last name is too long', () => {
      const res11 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        samples.nameFirst,
        invalidData.nameLong
      ); 
      const body = JSON.parse(res11.body.toString());
      expect(res11.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
    test('returns 400 when last name is invalid', () => {
      const res12 = adminAuthRegisterRequest(
        samples.email,
        samples.password,
        samples.nameFirst,
        invalidData.nameNumber
      ); 
      const body = JSON.parse(res12.body.toString());
      expect(res12.statusCode).toStrictEqual(400);
      expect(body.error).toEqual(expect.any(String));
    });
  });
})