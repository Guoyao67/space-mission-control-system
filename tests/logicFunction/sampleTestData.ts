import { DataStore } from "../../src/type";

export const testData: DataStore = {
  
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
      sessionIds: ['jjksshdbsnsgtdx'],
    }, 
    {
      controlUserId: 333,
      nameFirst: 'Jone',
      nameLast: 'Smith',
      email: 'j.smith@unsw.edu.au',

      
      numSuccessfulLogins: 3,
      numFailedPasswordsSinceLastLogin: 1,

      
      passwordHash: 'Password321!',
      oldPasswordHashList: ['OldPassword'],
      sessionIds: ['hjdudcdikdxkjhb']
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
      assignedAstronautId: [987]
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
      assignedAstronautId:[888]
    }, 
  ],

  astronauts: [
    {
      astronautId: 888,
      controlUserId: 111,
      nameFirst: 'Jogn',
      nameLast: 'Smith',
      rank: 'Expert',
      age: 31,
      weight: 70,
      height: 178,
      timeCreated: 1234,
      timeLastEdited: 5678,
      assignedMissionId: 123,
    }, 
    {
      astronautId: 987,
      controlUserId: 333,
      nameFirst: 'Hello',
      nameLast: 'Space',
      rank: 'Robot-1',
      age: 20,
      weight: 80,
      height: 150,
      timeCreated: 1234,
      timeLastEdited: 5678,
      assignedMissionId: 1,
    }
  ],
  sessionCheckList: {
    'jjksshdbsnsgtdx': 111,
    'hjdudcdikdxkjhb': 333
  }
};
