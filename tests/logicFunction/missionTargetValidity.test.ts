import { missionTargetValidity } from '../../src/helperFunction/index';
import { clear } from '../../src/other';
/*
  Tests for missionTargetValidity:
  - Accepts string targets with length <= 100 (including empty string).
  - Rejects strings longer than 100.
  - Rejects any non-string input.
*/

beforeEach(() => {
  clear();
});

describe('helperFunction: missionTargetValidity', () => {
  test('accepts empty string (empty string is allowed)', () => {
    expect(missionTargetValidity('')).toBe(true);
  });

  test('accepts strings of length <= 100', () => {
    expect(missionTargetValidity('a'.repeat(100))).toBe(true);
    expect(missionTargetValidity('hello')).toBe(true);
  });

  test('rejects strings of length > 100', () => {
    expect(missionTargetValidity('a'.repeat(101))).toBe(false);
  });

  test('rejects non-string values', () => {
    expect(missionTargetValidity(null as unknown as string)).toBe(false);
    expect(missionTargetValidity(undefined as unknown as string)).toBe(false);
    expect(missionTargetValidity(123 as unknown as string)).toBe(false);
    expect(missionTargetValidity({} as unknown as string)).toBe(false);
    expect(missionTargetValidity([] as unknown as string)).toBe(false);
  });
});
