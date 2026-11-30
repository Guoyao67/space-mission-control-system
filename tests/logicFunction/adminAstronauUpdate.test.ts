import { adminAstronautUpdate } from '../../src/astronaut/adminAstronautUpdate'; 
import { errorCategories, getData, setData } from '../../src/dataStore';
import { DataStore } from '../../src/type';

describe('Logic Function: adminAstronautUpdate', () => {
  let userId1: number;
  let userId2: number;
  let astronautId: number;
  const originalTime = 1600000000;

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
    astronautId = 101;

    const data = getData();
    data.astronauts.push({
      astronautId: astronautId,
      controlUserId: userId1,
      nameFirst: 'Neil',
      nameLast: 'Armstrong',
      rank: 'Commander',
      age: 38,
      weight: 75,
      height: 180,
      timeCreated: originalTime,
      timeLastEdited: originalTime,
      assignedMissionId: null
    });
    setData(data);
  });

  test('Success: Successfully updates provided details and refreshes timeLastEdited', () => {
   
    const newInfo = { rank: 'Captain', nameLast: 'Aldrin' };
    
    const result = adminAstronautUpdate(userId1, astronautId, newInfo);

    expect(result).toStrictEqual({});

    const updatedAstronaut = getData().astronauts[0];
    
   
    expect(updatedAstronaut.rank).toBe('Captain');
    expect(updatedAstronaut.nameLast).toBe('Aldrin');
    
    
    expect(updatedAstronaut.nameFirst).toBe('Neil');
    expect(updatedAstronaut.age).toBe(38);

    
    expect(updatedAstronaut.timeLastEdited).toBeGreaterThan(originalTime);
  });

  test('Error: Astronaut does not exist (BAD_INPUT)', () => {
    const result = adminAstronautUpdate(userId1, 9999, { age: 40 });
    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT
    });
  });

  test('Error: Unauthorized access (INACCESSIBLE_VALUE)', () => {
    const result = adminAstronautUpdate(userId2, astronautId, { rank: 'Rookie' });
    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.INACCESSIBLE_VALUE
    });
  });

  test('Error: Invalid update detail - empty nameFirst (BAD_INPUT)', () => {
    const result = adminAstronautUpdate(userId1, astronautId, { nameFirst: '' });
    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT
    });
  });

  test('Error: Invalid update detail - empty nameLast (BAD_INPUT)', () => {
    const result = adminAstronautUpdate(userId1, astronautId, { nameLast: '' });
    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT
    });
  });

  test('Error: Invalid update detail - negative age (BAD_INPUT)', () => {
    const result = adminAstronautUpdate(userId1, astronautId, { age: -5 });
    expect(result).toStrictEqual({
      error: expect.any(String),
      errorCategory: errorCategories.BAD_INPUT
    });
  });
});