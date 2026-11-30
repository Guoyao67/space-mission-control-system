import { adminAuthLogout, adminAuthRegister } from '../../src/auth';
import { getUserId } from '../../src/helperFunction';
import { errorCategories} from '../../src/dataStore';
import { LoginResponse, AuthError } from './../../src/type';

describe('adminAuthLogout', () => {

  test('should return an empty object and remove session on success', () => {
    const validSessionId = (adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId;
    
    const result = adminAuthLogout(validSessionId);

    expect(result).toEqual({});
    
    const checkAgain = getUserId(validSessionId);
    expect(checkAgain).toHaveProperty('error');
  });


  test('should return an AuthError if getUserId fails', () => {
    const invalidSessionId = 'invalidSession';
    (adminAuthRegister('a@b.com', 'password123', 'Paul', 'Yu') as LoginResponse).controlUserSessionId;

    const result = adminAuthLogout(invalidSessionId);

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.INVALID_CREDENTIALS);
  });

});