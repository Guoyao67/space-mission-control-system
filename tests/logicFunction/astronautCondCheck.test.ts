import { astronautCondCheck } from '../../src/helperFunction/astronautCondCheck';
import { errorCategories } from '../../src/dataStore';

describe('astronautCondCheck', () => {
  test('returns error when age is invalid', () => {
    const result = astronautCondCheck(17, 60, 170);
    expect(result).toMatchObject({error: 'Age is invalid', errorCategory: errorCategories.BAD_INPUT});
  });
  test('returns error when weight is invalid', () => {
    const result = astronautCondCheck(20, 100, 170);
    expect(result).toMatchObject({error: 'Weight is invalid', errorCategory: errorCategories.BAD_INPUT});
  });
  test('returns error when height is invalid', () => {
    const result = astronautCondCheck(20, 70, 230);
    expect(result).toMatchObject({error: 'Height is invalid', errorCategory: errorCategories.BAD_INPUT});
  });
  test('returns empty object when all astronaut conditions are valid', () => {
    const result = astronautCondCheck(20, 70, 170);
    expect(result).toStrictEqual({});
  });
});