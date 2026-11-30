import { adminAstronautRemove } from '../../src/astronaut';
import { errorCategories, getData, setData } from '../../src/dataStore';
import { DataStore } from '../../src/type';

describe('Logic Function: adminAstronautRemove', () => {
  let userId1: number;
  let userId2: number;
  let astronautNormal: number;
  let astronautAssigned: number;
  let missionId1: number;

  beforeEach(() => {

    const emptyData: DataStore = {
      controlUsers: [],
      missions: [],
      astronauts: [],
      sessionCheckList: {},
    };
    setData(emptyData);

    userId1 = 1;
    userId2 = 2; 
    astronautNormal = 101;
    astronautAssigned = 102;
    missionId1 = 501;

    const data = getData();
    
    
    data.astronauts.push({
      astronautId: astronautNormal,
      controlUserId: userId1,
      nameFirst: 'Neil',
      nameLast: 'Armstrong',
      rank: 'Commander',
      age: 38,
      weight: 75,
      height: 180,
      timeCreated: 123456789,
      timeLastEdited: 123456789,
      assignedMissionId: null 
    });

    
    data.astronauts.push({
      astronautId: astronautAssigned,
      controlUserId: userId1,
      nameFirst: 'Buzz',
      nameLast: 'Aldrin',
      rank: 'Pilot',
      age: 39,
      weight: 72,
      height: 175,
      timeCreated: 123456789,
      timeLastEdited: 123456789,
      assignedMissionId: missionId1 
    });

    data.missions.push({
      missionId: missionId1,
      ownerControlUserId: userId1,
      name: 'Apollo 11',
      description: 'Moon landing',
      target: 'Moon',
      timeCreated: 123,
      timeLastEdited: 123,
      assignedAstronautId: [astronautAssigned]
    });

    setData(data);
  });

  test('Success: Successfully removes an astronaut', () => {
    
    const result = adminAstronautRemove(userId1, astronautNormal);

    
    expect(result).toStrictEqual({});

    
    const data = getData();
    const found = data.astronauts.find(a => a.astronautId === astronautNormal);
    expect(found).toBeUndefined();
  });

  test('Error: Astronaut does not exist (BAD_INPUT)', () => {
    const invalidId = 9999;
    const result = adminAstronautRemove(userId1, invalidId);

    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT
    });
  });

  test('Error: Unauthorized access (INACCESSIBLE_VALUE)', () => {
    
    const result = adminAstronautRemove(userId2, astronautNormal);

    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });
  });

  test('Error: Astronaut is assigned to a mission (BAD_INPUT)', () => {
    
    const result = adminAstronautRemove(userId1, astronautAssigned);

    
    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT
    });
  });
});