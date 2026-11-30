import { clearRequest, adminAuthRegisterRequest, adminAuthLoginRequest, adminControlUserDetailsUpdateRequest, adminControlUserDetailsRequest } from './requestHelpers';
import { invalidData, sampleData } from './sampleData';

describe('PUT /v1/admin/controluser/details', () => {
  let controlUserSessionId: string;
  let testUser: {
    email: string,
    nameFirst: string,
    nameLast: string
    password: string,
  };

  const newUser = sampleData.controlUsers[1];

  beforeEach(() => {
    clearRequest();

    testUser = sampleData.controlUsers[0];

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
    test('successfully update all details', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        newUser.email,
        newUser.nameFirst,
        newUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(200);
      expect(JSON.parse(updateResult.body.toString())).toStrictEqual({});

      const details = adminControlUserDetailsRequest(controlUserSessionId);
      const updateUser = JSON.parse(details.body.toString()).user;
      const [nameFirst, nameLast] = updateUser.name.split(' ');

      expect(updateUser.email).toBe(newUser.email);
      expect(nameFirst).toBe(newUser.nameFirst);
      expect(nameLast).toBe(newUser.nameLast);
    });

    test('successfully update email only', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        newUser.email,
        testUser.nameFirst,
        testUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(200);

      const details = adminControlUserDetailsRequest(controlUserSessionId);
      const updateUser = JSON.parse(details.body.toString()).user;
      const [nameFirst, nameLast] = updateUser.name.split(' ');

      expect(updateUser.email).toBe(newUser.email);
      expect(nameFirst).toBe(testUser.nameFirst);
      expect(nameLast).toBe(testUser.nameLast);
    });

    test('successfully update last name only', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        testUser.email,
        testUser.nameFirst,
        newUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(200);

      const details = adminControlUserDetailsRequest(controlUserSessionId);
      const updateUser = JSON.parse(details.body.toString()).user;
      const [nameFirst, nameLast] = updateUser.name.split(' ');

      expect(updateUser.email).toBe(testUser.email);
      expect(nameFirst).toBe(testUser.nameFirst);
      expect(nameLast).toBe(newUser.nameLast);
    });

    test('successfully update first name only', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        testUser.email,
        newUser.nameFirst,
        testUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(200);

      const details = adminControlUserDetailsRequest(controlUserSessionId);
      const updateUser = JSON.parse(details.body.toString()).user;
      const [nameFirst, nameLast] = updateUser.name.split(' ');

      expect(updateUser.email).toBe(testUser.email);
      expect(nameFirst).toBe(newUser.nameFirst);
      expect(nameLast).toBe(testUser.nameLast);
    });
  });

  describe('error cases', () => {
    test('valid structure but different session id', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        invalidData.invalidSessionId,
        newUser.email,
        newUser.nameFirst,
        newUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(401);
    });

    test('invalid first name', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        newUser.email,
        invalidData.nameNumber,
        newUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });

    test('invalid last name', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        newUser.email,
        newUser.nameFirst,
        invalidData.nameNumber
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });

    test('email used by another user', () => {
      adminAuthRegisterRequest(
        newUser.email,
        newUser.password,
        'N' + newUser.nameFirst,
        'S' + newUser.nameLast
      );

      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        newUser.email,
        newUser.nameFirst,
        newUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });

    test('invalid email', () => {
      const updateResult = adminControlUserDetailsUpdateRequest(
        controlUserSessionId,
        invalidData.emailInvalid,
        newUser.nameFirst,
        newUser.nameLast
      );

      expect(updateResult.statusCode).toStrictEqual(400);
      expect(JSON.parse(updateResult.body.toString())).toHaveProperty('error');
    });
  });
});
