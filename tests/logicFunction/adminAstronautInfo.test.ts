import { adminAstronautInfo } from "../../src/astronaut";
import { errorCategories, getData, setData } from '../../src/dataStore';
import { DataStore } from "../../src/type";

describe('Logic Function: adminAstronautInfo', () => {
  let userId1: number;
  let userId2: number;
  let astronautId1: number;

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
    astronautId1 = 100;

    const data = getData();
    
    data.astronauts.push({
      astronautId: astronautId1,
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
    setData(data);
  });

  test('Success: Successfully retrieves astronaut info', () => {
    
    const result = adminAstronautInfo(userId1, astronautId1);

    
    expect(result).toStrictEqual({
      astronautId: astronautId1,
      designation: 'Commander Neil Armstrong',
      timeAdded: 123456789,
      timeLastEdited: 123456789,
      age: 38,
      weight: 75,
      height: 180,
      assignedMission: null
    });
  });

  test('Error: Astronaut does not exist (BAD_INPUT)', () => {
    const invalidAstronautId = 9999;
    
    const result = adminAstronautInfo(userId1, invalidAstronautId);

    
    expect(result).toStrictEqual({
      error: expect.any(String), 
      errorCategory: errorCategories.BAD_INPUT
    });
  });

  test('Error: Unauthorized access (INACCESSIBLE_VALUE)', () => {
    
    const result = adminAstronautInfo(userId2, astronautId1);

    
    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });
  });
});