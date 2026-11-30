import { getData } from '../../src/dataStore';
import { adminMissionInfo } from '../../src/mission';
import { testData } from './sampleTestData';
import { DataStore } from '../../src/type';
import { mocked } from 'jest-mock';

jest.mock('../../src/dataStore');

const emptyData: DataStore = {
  controlUsers: [], 
  missions: [], 
  astronauts: [], 
  sessionCheckList: {} 
}

describe('adminMissionInfo test ', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getData).mockReturnValue(testData);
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
    jest.mocked(getData).mockReturnValue(emptyData);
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
      assignedAstronauts: [
        {
          astronautId: 987,
          designation: "Robot-1 Hello Space",
        },
      ],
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
      assignedAstronauts: [
        {
          astronautId: 888,
          designation: "Expert Jogn Smith",
        },
      ],
    });
  });
});
