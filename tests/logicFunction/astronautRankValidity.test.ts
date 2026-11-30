import { astronautRankValidity } from '../../src/helperFunction/astronautRankValidity';

describe('astronautRankValidity', () => {
  test('returns true when rank is a valid integer between 1 and 5', () => {
    const result = astronautRankValidity(3);
    expect(result).toStrictEqual(true);
  });
  test('returns false when rank is not an integer', () => {
    const result = astronautRankValidity(3.5);
    expect(result).toStrictEqual(false);
  });
  test('returns false when rank is above the valid range', () => {
    const result = astronautRankValidity(10);
    expect(result).toStrictEqual(false);
  });
  test('returns false when rank is below the valid range', () => {
    const result = astronautRankValidity(0);
    expect(result).toStrictEqual(false);
  });
});