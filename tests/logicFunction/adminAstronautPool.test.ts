import { clear } from '../../src/other';
import { setData } from '../../src/dataStore';
import { adminAstronautPool } from '../../src/astronaut/adminAstronautPool';
import { testData } from './sampleTestData';

beforeEach(() => {
  clear();
  setData(testData);
});

describe('success cases', () => {
  test('returns astronauts for valid controlUserId', () => {
    const pool = adminAstronautPool(111);

    expect(pool.astronauts.length).toBe(1);
    expect(pool.astronauts[0].designation).toBe('Expert Jogn Smith');
    expect(pool.astronauts[0].assigned).toBe(true);
  });

  test('returns empty array to user with no astronauts', () => {
    clear();
    const pool = adminAstronautPool(111);
    expect(pool.astronauts).toEqual([]);
  });

  test('returns astronaut with assigned mission', () => {
    const pool = adminAstronautPool(333);

    expect(pool.astronauts.length).toBe(1);
    expect(pool.astronauts[0].designation).toBe('Robot-1 Hello Space');
    expect(pool.astronauts[0].assigned).toBe(true);
  });
});

describe('fail cases', () => {
  test('controlUserId does not exist', () => {
    const pool = adminAstronautPool(999);
    expect(pool.astronauts).toEqual([]);
  });
});
