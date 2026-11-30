import { passwordValidity } from '../../src/helperFunction/index';
import { errorCategories } from '../../src/testSamples';
import { clear } from '../../src/other';

beforeEach(() => {
  clear();
});

describe('passwordValidity', () => {
  describe('successful case', () => {
    test('valid password', () => {
      const result = passwordValidity('password123');

      expect(result).toBeNull();
    });
  });

  describe('unsuccessful cases', () => {
    test('password shorter than 8 chars', () => {
      const result = passwordValidity('abc123');

      expect(result![0].errorCategory).toBe(errorCategories.BAD_INPUT);
    });

    describe('either no letter or no number', () => {
      test('password with no letter', () => {
        const result = passwordValidity('abcdefgh');

        expect(result![0].errorCategory).toBe(errorCategories.BAD_INPUT);
      });

      test('password with no number', () => {
        const result = passwordValidity('12345678');

        expect(result![0].errorCategory).toBe(errorCategories.BAD_INPUT);
      });
    });
  });
});
