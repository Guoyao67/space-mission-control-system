import { getData } from '../dataStore.js';
import { adminMissionInfo } from '../mission.js';
import { testData } from './testSampleData.js';

jest.mock('../dataStore.js');

describe('adminMissionInfo test ', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getData.mockReturnValue(testData);
  });

  test('invalid controlUserId', () => {
    expect(adminMissionInfo(999, 123)).toEqual({ error: expect.any(String), errorCategory: 'INVALID_CREDENTIALS' });
  });
  test('missionId not found', () => {
    expect(adminMissionInfo(111, 999)).toEqual({ error: expect.any(String), errorCategory: 'INACCESSIBLE_VALUE' });
  });
  test('missionId mismatch', () => {
    expect(adminMissionInfo(111, 123)).toEqual({ error: expect.any(String), errorCategory: 'INACCESSIBLE_VALUE' });
  });
  test('empty data', () => {
    getData.mockReturnValue({ controlUsers: [], missions: [] });
    expect(adminMissionInfo(333, 123)).toEqual({ error: expect.any(String), errorCategory: 'INVALID_CREDENTIALS' });
  });
  test('valid mission 1', () => {
    expect(adminMissionInfo(111, 1)).toEqual({
      missionId: 1,

      name: 'Mercury',
      description:
                '...',
      target: 'Earth',

      timeCreated: 1,
      timeLastEdited: 1,
    });
  });
  test('valid mission 2', () => {
    expect(adminMissionInfo(333, 123)).toEqual({
      missionId: 123,

      name: 'Jupiter',
      description:
                '...',
      target: 'Earth',

      timeCreated: 333,
      timeLastEdited: 632,
    });
  });
});
