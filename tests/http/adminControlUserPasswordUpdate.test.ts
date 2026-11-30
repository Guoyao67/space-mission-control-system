import { clearRequest, adminAuthRegisterRequest, adminAuthLoginRequest, adminControlUserPasswordUpdateRequest } from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('PUT /v1/admin/controluser/password', () => {
  let controlUserSessionId: string;
  let testUser = sampleData.controlUsers[0];
  const newPass = sampleData.controlUsers[1].password;
  beforeEach(() => {
    clearRequest();

    adminAuthRegisterRequest(
      testUser.email,
      testUser.password,
      testUser.nameFirst,
      testUser.nameLast
    );

    const loginResult = adminAuthLoginRequest(
      testUser.email,
      testUser.password
    );

    controlUserSessionId = JSON.parse(loginResult.body.toString()).controlUserSessionId;
  });

  describe('success cases', () => {
    test('successfully update new password to log in', () => {
      const updateResult = adminControlUserPasswordUpdateRequest(
        controlUserSessionId,
        testUser.password,
        newPass
      );

      expect(updateResult.statusCode).toStrictEqual(200);
      expect(JSON.parse(updateResult.body.toString())).toStrictEqual({});

      const newLogin = adminAuthLoginRequest(
        testUser.email,
        newPass
      );

      expect(newLogin.statusCode).toStrictEqual(200);
      expect(JSON.parse(newLogin.body.toString())).toHaveProperty('controlUserSessionId');
    });
  });

  describe('error cases', () => {
    test('incorrect old password', () => {
      const updateResult = adminControlUserPasswordUpdateRequest(
        controlUserSessionId,
        invalidData.passwordWrong,
        newPass
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });

    test('old password match new password', () => {
      adminControlUserPasswordUpdateRequest(
        controlUserSessionId,
        testUser.password,
        newPass
      );

      const updateResult = adminControlUserPasswordUpdateRequest(
        controlUserSessionId,
        newPass,
        newPass
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });

    test('used new password', () => {
      adminControlUserPasswordUpdateRequest(
        controlUserSessionId,
        testUser.password,
        newPass
      );

      const updateResult = adminControlUserPasswordUpdateRequest(
        controlUserSessionId,
        newPass,
        testUser.password
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });

    test('invalid new password', () => {
      const updateResult = adminControlUserPasswordUpdateRequest(
        controlUserSessionId,
        testUser.password,
        invalidData.passwordInvalid
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });

    test('invalid controlUserSessionId', () => {
      const updateResult = adminControlUserPasswordUpdateRequest(
        invalidData.invalidSessionId,
        testUser.password,
        newPass
      );

      expect(updateResult.statusCode).toStrictEqual(401);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });
  });
});
