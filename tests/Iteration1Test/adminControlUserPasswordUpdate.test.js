import {
  adminAuthRegister,
  adminControlUserPasswordUpdate
} from '../auth.js';
import { errorCategories } from '../testSamples.js';
import { clear } from '../other.js';

beforeEach(() => {
  clear();
});

describe('adminControlUserPasswordUpdate', () => {
  describe('successful case', () => {
    test('password update success', () => {
      const { controlUserId } = adminAuthRegister(
        'student@ad.unsw.edu.au',
        'password123',
        'Paul',
        'Yu'
      );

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
        const { controlUserId } = adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        );

        const result = adminControlUserPasswordUpdate(
          controlUserId,
          'wrongpass123',
          'newpass123'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('new password same as old password', () => {
        const { controlUserId } = adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        );

        const result = adminControlUserPasswordUpdate(
          controlUserId,
          'password123',
          'password123'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('new password been used before', () => {
        const { controlUserId } = adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        );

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
        const { controlUserId } = adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        );

        const result = adminControlUserPasswordUpdate(
          controlUserId,
          'password123',
          'new123'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      describe('password without letter or number', () => {
        test('password without letter', () => {
          const { controlUserId } = adminAuthRegister(
            'student@ad.unsw.edu.au',
            'password123',
            'Paul',
            'Yu'
          );

          const result = adminControlUserPasswordUpdate(
            controlUserId,
            'password123',
            '12345678'
          );

          expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
        });

        test('password without number', () => {
          const { controlUserId } = adminAuthRegister(
            'student@ad.unsw.edu.au',
            'password123',
            'Paul',
            'Yu'
          );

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
