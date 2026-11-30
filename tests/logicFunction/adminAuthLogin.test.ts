import { adminAuthLogin, adminAuthRegister } from '../../src/auth';
import { LoginResponse } from '../../src/type';
import { errorCategories } from '../../src/testSamples';
import { clear } from '../../src/other';
import { getUserId, hashPassword } from '../../src/helperFunction';
// start our tests file, every funciton can have a describe block
beforeEach(() => {
  clear();
});
const hash = hashPassword('Password123!');
describe('Auth tests', () => {
  describe('adminAuthLogin', () => {
    test('adminAuthLogin test successful with userId', () => {
      const regResult = adminAuthRegister('valid@email.com', 'Password123!', 'John', 'Doe');
      expect(regResult).toHaveProperty('controlUserSessionId');
      const loginResult = (adminAuthLogin('valid@email.com', 'Password123!') as LoginResponse).controlUserSessionId;
      expect(getUserId(loginResult)).toEqual(getUserId((regResult as LoginResponse).controlUserSessionId));// login and register should give same userId
    });
    test('Login with unregistered email', () => {
      const result = adminAuthLogin('testd@email.com', hash);
      expect(result).toMatchObject({
        error: expect.any(String),
        errorCategory: errorCategories.BAD_INPUT
      });
    });
    test('Login with wrong password', () => {
      adminAuthRegister('valid@email.com', 'Password123!', 'John', 'Doe');

      const result = adminAuthLogin('valid@email.com', 'WrongPass000!');

      expect(result).toMatchObject({
        error: expect.any(String),
        errorCategory: errorCategories.BAD_INPUT
      });
    });
  });
});
