import {
  adminControlUserDetailsUpdate,
  adminAuthRegister,
  adminControlUserDetails,
} from '../../src/auth';
import { errorCategories } from '../../src/testSamples';
import { clear } from '../../src/other';
import { getUserId } from '../../src/helperFunction';
import { LoginResponse, UserDetailsResponse } from '../../src/type';

beforeEach(() => {
  clear();
});

describe('adminControlUserDetailsUpdate', () => {
  describe('successful case', () => {
    test('update email, first name and last name', () => {
      const controlUserSessionId = (adminAuthRegister(
        'student@ad.unsw.edu.au',
        'password123',
        'Paul',
        'Yu'
      ) as LoginResponse).controlUserSessionId;

      const userId = getUserId(controlUserSessionId) as number;

      const result = adminControlUserDetailsUpdate(
        userId,
        'newemail@ad.unsw.edu.au',
        'Paulo',
        'Ryu'
      );

      expect(result).toEqual({});

      const { user } = adminControlUserDetails(userId) as UserDetailsResponse;

      expect(user.email).toBe('newemail@ad.unsw.edu.au');
      expect(user.name).toBe('Paulo Ryu');
    });

    describe('INVALID_CREDENTIALS error', () => {
      test('controlUserId does not exist', () => {
        const result = adminControlUserDetailsUpdate(
          9999,
          'test@unsw.edu.au',
          'John',
          'Smith'
        );

        expect(result.errorCategory).toBe(errorCategories.INVALID_CREDENTIALS);
      });
    });

    describe('BAD_INPUT error', () => {
      test('invalid email', () => {
        const controlUserSessionId = (adminAuthRegister(
          'student@unsw.edu.au',
          'password123',
          'Niko',
          'Sun'
        ) as LoginResponse).controlUserSessionId;

        const result = adminControlUserDetailsUpdate(
          getUserId(controlUserSessionId) as number,
          'notemail',
          'Nicolas',
          'Son'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('email already used by another user', () => {
        adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        );

        const controlUserSessionId = (adminAuthRegister(
          'student2@ad.unsw.edu.au',
          'password456',
          'Paulo',
          'Son'
        ) as LoginResponse).controlUserSessionId;
        ;

        const result = adminControlUserDetailsUpdate(
          getUserId(controlUserSessionId) as number,
          'student@ad.unsw.edu.au',
          'Paulo',
          'Son'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('invalid first name', () => {
        const controlUserSessionId = (adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        ) as LoginResponse).controlUserSessionId;

        const result = adminControlUserDetailsUpdate(
          getUserId(controlUserSessionId) as number,
          'student@ad.unsw.edu.au',
          'P1',
          'Yu'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('invalid last name', () => {
        const controlUserSessionId = (adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        ) as LoginResponse).controlUserSessionId;

        const result = adminControlUserDetailsUpdate(
          getUserId(controlUserSessionId) as number,
          'student@ad.unsw.edu.au',
          'Paul',
          'Y1'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });
    });
  });
});
