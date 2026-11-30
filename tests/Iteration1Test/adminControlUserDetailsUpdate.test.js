import {
  adminControlUserDetailsUpdate,
  adminAuthRegister
} from '../auth.js';
import { data } from '../dataStore.js';
import { errorCategories } from '../testSamples.js';
import { clear } from '../other.js';

beforeEach(() => {
  clear();
});

describe('adminControlUserDetailsUpdate', () => {
  describe('successful case', () => {
    test('update email, first name and last name', () => {
      const { controlUserId } = adminAuthRegister(
        'student@ad.unsw.edu.au',
        'password123',
        'Paul',
        'Yu'
      );

      const result = adminControlUserDetailsUpdate(
        controlUserId,
        'newemail@ad.unsw.edu.au',
        'Paulo',
        'Ryu'
      );

      expect(result).toEqual({});

      const user = data.controlUsers.find(u => u.controlUserId === controlUserId);

      expect(user.email).toBe('newemail@ad.unsw.edu.au');
      expect(user.nameFirst).toBe('Paulo');
      expect(user.nameLast).toBe('Ryu');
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
        const { controlUserId } = adminAuthRegister(
          'student@unsw.edu.au',
          'password123',
          'Niko',
          'Sun'
        );

        const result = adminControlUserDetailsUpdate(
          controlUserId,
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

        const { controlUserId } = adminAuthRegister(
          'student2@ad.unsw.edu.au',
          'password456',
          'Paulo',
          'Son'
        );

        const result = adminControlUserDetailsUpdate(
          controlUserId,
          'student@ad.unsw.edu.au',
          'Paulo',
          'Son'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('invalid first name', () => {
        const { controlUserId } = adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        );

        const result = adminControlUserDetailsUpdate(
          controlUserId,
          'student@ad.unsw.edu.au',
          'P1',
          'Yu'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('invalid last name', () => {
        const { controlUserId } = adminAuthRegister(
          'student@ad.unsw.edu.au',
          'password123',
          'Paul',
          'Yu'
        );

        const result = adminControlUserDetailsUpdate(
          controlUserId,
          'student@ad.unsw.edu.au',
          'Paul',
          'Y1'
        );

        expect(result.errorCategory).toBe(errorCategories.BAD_INPUT);
      });
    });
  });
});
