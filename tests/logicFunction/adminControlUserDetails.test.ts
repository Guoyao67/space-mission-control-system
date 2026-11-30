import {getData } from '../../src/dataStore';
import { adminControlUserDetails } from '../../src/auth';
import { testData } from './sampleTestData';
import { mocked } from 'jest-mock';
import { DataStore } from '../../src/type';

jest.mock('../../src/dataStore');

const emptyData: DataStore = {
  controlUsers: [], 
  missions: [], 
  astronauts: [], 
  sessionCheckList: {} 
}

describe('adminControlUserDetails test ', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getData).mockReturnValue(testData);
  });

  test('invalid controlUserId 1', () => {
    expect(adminControlUserDetails(999)).toEqual({ error: expect.any(String), errorCategory: 'INVALID_CREDENTIALS' });
  });
  test('invalid controlUserId 2', () => {
    expect(adminControlUserDetails(1)).toEqual({ error: expect.any(String), errorCategory: 'INVALID_CREDENTIALS' });
  });
  test('empty data', () => {
    jest.mocked(getData).mockReturnValue(emptyData);
    expect(adminControlUserDetails(333)).toEqual({ error: expect.any(String), errorCategory: 'INVALID_CREDENTIALS' });
  });
  test('valid user 1', () => {
    expect(adminControlUserDetails(111)).toEqual({
      user: {
        controlUserId: 111,
        name: 'James Candy',
        email: 'james.Candy@unsw.edu.au',
        numSuccessfulLogins: 3,
        numFailedPasswordsSinceLastLogin: 1,
      }
    });
  });
  test('valid user 2', () => {
    expect(adminControlUserDetails(333)).toEqual({
      user: {
        controlUserId: 333,
        name: 'Jone Smith',
        email: 'j.smith@unsw.edu.au',
        numSuccessfulLogins: 3,
        numFailedPasswordsSinceLastLogin: 1,
      }
    });
  });
});
