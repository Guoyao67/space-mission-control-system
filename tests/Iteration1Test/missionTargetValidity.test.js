import { setData } from '../dataStore.js';
import { missionTargetValidity } from '../helperFunction/index.js';
/*
  Tests for missionTargetValidity:
  - Accepts string targets with length <= 100 (including empty string).
  - Rejects strings longer than 100.
  - Rejects any non-string input.
*/

beforeEach(() => {
  setData({
    controlUsers: [],
    missions: [],
  });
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
    expect(missionTargetValidity(null)).toBe(false);
    expect(missionTargetValidity(undefined)).toBe(false);
    expect(missionTargetValidity(123)).toBe(false);
    expect(missionTargetValidity({})).toBe(false);
    expect(missionTargetValidity([])).toBe(false);
  });
});
