import { clear } from '../../src/other';
import { getData, setData } from '../../src/dataStore';
import { testData } from './sampleTestData';
import { DataStore } from '../../src/type';

const testingData: DataStore = {
  controlUsers: [
    {
      controlUserId: 111,
      nameFirst: 'James',
      nameLast: 'Candy',
      email: 'james.Candy@unsw.edu.au',

      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 1,

      passwordHash: 'Password123!',
      oldPasswordHashList: ['OldPassword'],
      sessionIds: ['abcd1234']
    },
  ],

  missions: [
    {
      missionId: 1,
      ownerControlUserId: 111,

      name: 'Mercury',
      description: 'Test mission to Mercury',
      target: 'Earth',

      timeCreated: 1,
      timeLastEdited: 1,
      assignedAstronautId: [111]
    },
  ],

  astronauts: [
    {
      astronautId: 111,
      controlUserId: 111,
      nameFirst: 'James',
      nameLast: 'Candy',

      rank: '1',
      age: 20,
      weight: 70,
      height: 180,

      timeCreated: 1,
      timeLastEdited: 1,
      assignedMissionId: 1
    }
  ],

  sessionCheckList: {}
};

beforeEach(() => {
  setData(testData);
});

test('clear resets dataStore', () => {
  const clearReturn = clear();
  const newData = getData();

  expect(clearReturn).toEqual({});
  expect(newData).toEqual({
    controlUsers: [],
    missions: [],
    astronauts: [],
    sessionCheckList: {}
  });
});
