import { adminAuthLogin, adminAuthRegister } from '../auth.js';
import { errorCategories } from '../testSamples.js';
import { clear } from '../other.js';
// start our tests file, every funciton can have a describe block
describe('Auth tests', () => {
  describe('adminAuthLogin', () => {
    test('adminAuthLogin test successful with userId', () => {
      const regResult = adminAuthRegister('valid@email.com', 'Password123!', 'John', 'Doe');
      expect(regResult).toHaveProperty('controlUserId');
      const loginResult = adminAuthLogin('valid@email.com', 'Password123!');
      expect(loginResult).toEqual({ controlUserId: regResult.controlUserId });// login and register should give same userId
    });
    test('Login with unregistered email', () => {
      const result = adminAuthLogin('testd@email.com', 'Password123!');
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
