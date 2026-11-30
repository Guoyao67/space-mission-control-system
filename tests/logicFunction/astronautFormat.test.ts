import { clear } from '../../src/other';
import { adminAstronautCreate } from '../../src/astronaut';
import { astronautFormat } from '../../src/helperFunction/astronautFormat';
import { getData, setData } from '../../src/dataStore';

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
    sessionIds: ['123']
  };
}

beforeEach(() => {
  clear();

  const data = getData();
  data.controlUsers.push(createTestUser(1));
  setData(data);
});

describe('success case', () => {
  test('formats astronaut successfully', () => {
    const createResult = adminAstronautCreate(
      1,
      'Neil',
      'Armstrong',
      'Expert',
      35,
      70,
      180
    );

    if ('error' in createResult) {
      throw new Error('Creation failed');
    }

    const result = astronautFormat(createResult.astronautId);

    expect(result).toBe('Expert Neil Armstrong');
  });
});

describe('fail case', () => {
  test('astronautId does not exist', () => {
    const result = astronautFormat(999);

    expect(result).toEqual({ error: 'Invalid astronautId' });
  });
});
