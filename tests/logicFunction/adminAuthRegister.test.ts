import { adminAuthRegister } from '../../src/auth';
import { AuthError} from '../../src/type';
import { clear } from '../../src/other';


beforeEach(() => {
  clear();
});

describe('authregister', () => {
  describe('successful case', () => {
    test('successful registration', () => {
      const result = adminAuthRegister(
        'student@ad.unsw.edu.au',
        'password123!',
        'Paul',
        'Yu'
      );

      expect(result).toEqual({ controlUserSessionId: expect.any(String) });
    });
  });

  describe('error cases', () => {
    test('duplicate email', () => {
      adminAuthRegister(
        'student2@ad.unsw.edu.au',
        'password123!',
        'Nicolas',
        'Sun'
      );

      const result = adminAuthRegister(
        'student2@ad.unsw.edu.au',
        'password123!',
        'Niko',
        'Sun'
      ) as AuthError;

      expect(result.errorCategory).toBe('BAD_INPUT');
    });

    test('invalid email', () => {
      const result = adminAuthRegister(
        'notemail',
        'password123!',
        'Paul',
        'Yu'
      ) as AuthError;

      expect(result.errorCategory).toBe('BAD_INPUT');
    });

    test('password too short', () => {
      const result = adminAuthRegister(
        'student@ad.unsw.edu.au',
        'abc45',
        'Paul',
        'Yu'
      ) as AuthError;

      expect(result.errorCategory).toBe('BAD_INPUT');
    });

    test('password without number', () => {
      const result = adminAuthRegister(
        'student@ad.unsw.edu.au',
        'abcdefgh',
        'Paul',
        'Yu'
      ) as AuthError;

      expect(result.errorCategory).toBe('BAD_INPUT');
    });

    test('password without letter', () => {
      const result = adminAuthRegister(
        'student@ad.unsw.edu.au',
        '12345678',
        'Paul',
        'Yu'
      ) as AuthError;

      expect(result.errorCategory).toBe('BAD_INPUT');
    });

    test('first name too short', () => {
      const result = adminAuthRegister(
        'student@ad.unsw.edu.au',
        'password123',
        'P',
        'Yu'
      ) as AuthError;

      expect(result.errorCategory).toBe('BAD_INPUT');
    });

    test('last name with invalid character', () => {
      const result = adminAuthRegister(
        'student@ad.unsw.edu.au',
        'password123',
        'Paul',
        'Yu123'
      ) as AuthError;

      expect(result.errorCategory).toBe('BAD_INPUT');
    });
  });
});
