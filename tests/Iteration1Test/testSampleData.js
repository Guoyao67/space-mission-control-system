export const testData = {

  controlUsers: [
    {
      // all valid
      controlUserId: 111,
      nameFirst: 'James',
      nameLast: 'Candy',
      email: 'james.Candy@unsw.edu.au',

      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 1,

      password: 'Password123!',
      oldPasswordList: ['OldPassword'],
    },
    {
      // all valid
      controlUserId: 333,
      nameFirst: 'Jone',
      nameLast: 'Smith',
      email: 'j.smith@unsw.edu.au',

      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 1,

      password: 'Password321!',
      oldPasswordList: ['OldPassword'],
    },
  ],

  missions: [
    // all valid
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
    {
      missionId: 123,
      ownerControlUserId: 333,

      name: 'Jupiter',
      description:
        '...',
      target: 'Earth',

      timeCreated: 333,
      timeLastEdited: 632,
    },
  ]
};
