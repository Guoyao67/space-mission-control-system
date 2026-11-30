import {
  adminAuthRegister,
  adminControlUserPasswordUpdate,
} from '../../src/auth';
import { errorCategories } from '../../src/testSamples';
import { clear } from '../../src/other';
import { getUserId } from '../../src/helperFunction';
import { LoginResponse } from '../../src/type';

beforeEach(() => {
  clear();
});

describe('adminControlUserPasswordUpdate', () => {
  describe('successful case', () => {
    test('password update success', () => {
      const controlUserId = getUserId((adminAuthRegister(
        'student@ad.unsw.edu.au',
        'password123',
        'Paul',
        'Yu'
      ) as LoginResponse).controlUserSessionId) as number;

      const result = adminControlUserPasswordUpdate(
        controlUserId,
        'password123',
        'newpass123'
      );

      expect(result).toEqual({});
    });

    describe('INVALID_CREDENTIALS error', () => {
      test('controlUserId does not exist', () => {
        const result = adminControlUserPasswordUpdate(
          9999,
          'password123',
          'newpass123'
        );

        expect(result.errorCategory).toBe(errorCategories.INVALID_CREDENTIALS);
      });
    });

    describe('BAD_INPUT error', () => {
      test('old password is incorrect', () => {
        const controlUserId = getUserId((adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        ) as LoginResponse).controlUserSessionId) as number;

        const result = adminControlUserPasswordUpdate(
          controlUserId,
          'wrongpass123',
          'newpass123'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('new password same as old password', () => {
        const controlUserId = getUserId((adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        ) as LoginResponse).controlUserSessionId) as number;

        const result = adminControlUserPasswordUpdate(
          controlUserId,
          'password123',
          'password123'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('new password been used before', () => {
        const controlUserId = getUserId((adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        ) as LoginResponse).controlUserSessionId) as number;

        adminControlUserPasswordUpdate(
          controlUserId,
          'password123',
          'newpass123'
        );

        const result = adminControlUserPasswordUpdate(
          controlUserId,
          'newpass123',
          'password123'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('password with less than 8 characters', () => {
        const controlUserId = getUserId((adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        ) as LoginResponse).controlUserSessionId) as number;

        const result = adminControlUserPasswordUpdate(
          controlUserId,
          'password123',
          'new123'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      describe('password without letter or number', () => {
        test('password without letter', () => {
          const controlUserId = getUserId((adminAuthRegister(
            'student@ad.unsw.edu.au',
            'password123',
            'Paul',
            'Yu'
          ) as LoginResponse).controlUserSessionId) as number;

          const result = adminControlUserPasswordUpdate(
            controlUserId,
            'password123',
            '12345678'
          );

          expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
        });

        test('password without number', () => {
          const controlUserId = getUserId((adminAuthRegister(
            'student@ad.unsw.edu.au',
            'password123',
            'Paul',
            'Yu'
          ) as LoginResponse).controlUserSessionId) as number;

          const result = adminControlUserPasswordUpdate(
            controlUserId,
            'password123',
            'newpassword'
          );

          expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
        });
      });
    });
  });
});
