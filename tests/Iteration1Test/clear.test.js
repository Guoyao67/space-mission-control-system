import { clear } from '../other.js';
import { getData, setData } from '../dataStore.js';

const testData = {

  controlUsers: [
    {
      controlUserId: 111,
      nameFirst: 'James',
      nameLast: 'Candy',
      email: 'james.Candy@unsw.edu.au',

      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 1,

      password: 'Password123!',
      oldPasswordList: ['OldPassword'],
    },
  ],

  missions: [
    {
      missionId: 1,
      ownerControlUserId: 111,

      name: 'Mercury',
      description:
        '...',
      target: 'Earth',

      timeCreated: 1,
      timeLastEdited: 1,
    },
  ]
};

setData(testData);

test('clear all dataStore', () => {
  const clearReturn = clear();
  const newData = getData();
  expect(clearReturn).toEqual({});
  expect(newData).toEqual({
    controlUsers: [],
    missions: []
  });
});
