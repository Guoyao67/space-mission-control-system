import { clear } from '../../src/other';
import { getData, setData } from '../../src/dataStore';
import { missionFormat } from '../../src/helperFunction/missionFormat';
import { adminMissionCreate } from '../../src/mission';

function createTestUser(controlUserId: number) {
  return {
    controlUserId,
    nameFirst: 'Test',
    nameLast: 'User',
    email: `user${controlUserId}@example.com`,
    passwordHash: 'hash',
    oldPasswordHashList: ['hash1'],
    numSuccessfulLogins: 1,
    numFailedPasswordsSinceLastLogin: 0,
    sessionIds: ['abcd1234']
  };
}

beforeEach(() => {
  clear();

  const data = getData();
  data.controlUsers.push(createTestUser(1));
  setData(data);
});

describe('success cases', () => {
  test('formatted mission correctly', () => {
    const createResult = adminMissionCreate(
      1,
      'Apollo',
      'Moon landing mission',
      'Land on the moon'
    );

    if ('error' in createResult) {
      throw new Error('Mission creation failed');
    }

    const result = missionFormat(createResult.missionId);

    expect(result).toBe('Mission 1: Apollo');
  });
});

describe('fail cases', () => {
  test('missionId does not exist', () => {
    const result = missionFormat(999);

    expect(result).toEqual({ error: 'Mission not found' });
  });
});
