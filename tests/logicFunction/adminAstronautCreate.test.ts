import { clear } from '../../src/other';
import { adminAstronautCreate } from '../../src/astronaut/index';
import { testData } from './sampleTestData';
import { getData, setData, errorCategories } from '../../src/dataStore';
import { Astronaut, AuthError } from '../../src/type';

beforeEach(() => {
  clear();
  setData(testData);
});

describe('success cases', () => {
   test('Correct output + datastore modified', () => {
    const existingAstronauts = testData.astronauts.length;

    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Expert',
      39,
      90,
      190
    );

    expect(result).toHaveProperty('astronautId');

    const data = getData();
    expect(data.astronauts).toHaveLength(existingAstronauts + 1);

    const newAstronaut = data.astronauts[existingAstronauts];

    expect(newAstronaut.controlUserId).toBe(111);
    expect(newAstronaut.nameFirst).toBe('Buzz');
    expect(newAstronaut.nameLast).toBe('Lightyear');
    expect(newAstronaut.rank).toBe('Expert');
  });
});

describe('error cases', () => {
  test('returns error if controlUserId does not exist', () => {
    const existingAstronauts = testData.astronauts.length;
    
    const result = adminAstronautCreate(
      999,
      'Test',
      'User',
      'Expert',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.INVALID_CREDENTIALS);
  });

  test('invalid nameFirst characters', () => {
    const result = adminAstronautCreate(
      111,
      'B123',
      'Lightyear',
      'Expert',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('nameFirst too long', () => {
    const result = adminAstronautCreate(
      111,
      'A'.repeat(21),
      'Lightyear',
      'Expert',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('nameFirst too short', () => {
    const result = adminAstronautCreate(
      111,
      'A',
      'Lightyear',
      'Expert',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('invalid nameLast characters', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'L123',
      'Expert',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('nameLast too long', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'A'.repeat(21),
      'Expert',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('nameLast too short', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'A',
      'Expert',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('rank too short', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Cap',
      30,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('age too low', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Expert',
      19,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('age too high', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Expert',
      61,
      70,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('weight too high', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Expert',
      30,
      101,
      175
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('height too low', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Expert',
      30,
      70,
      149
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('height too high', () => {
    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Expert',
      30,
      70,
      201
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });

  test('duplicate astronaut name', () => {

    adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Expert',
      30,
      70,
      175
    );

    const result = adminAstronautCreate(
      111,
      'Buzz',
      'Lightyear',
      'Veteran',
      35,
      75,
      180
    );

    expect(result).toHaveProperty('error');
    expect((result as AuthError).errorCategory).toBe(errorCategories.BAD_INPUT);
  });
});
