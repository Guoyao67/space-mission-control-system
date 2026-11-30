import { astronautIdCheck } from '../../src/helperFunction/astronautIdCheck';
import { errorCategories } from '../../src/dataStore';
import { DataStore } from '../../src/type';
const emptyData: DataStore = {
  controlUsers: [],
  missions: [],
  astronauts: [],
  sessionCheckList: {}
};
const existAstronaut: DataStore = {
  controlUsers: [],
  missions: [],
  astronauts: [
    {
      astronautId: 1,
      controlUserId: 1,
      nameFirst: 'Guoyao',
      nameLast: 'Hu',
      rank: 'Commander',
      age: 20,
      weight: 80,
      height: 181,
      timeCreated: 0,
      timeLastEdited: 0,
      assignedMissionId: 0
    }
  ],
  sessionCheckList: {}
};

describe('astronautIdCheck', () => {
  test('returns error when astronautId does not exist', () => {
    const result = astronautIdCheck(emptyData, 1);
    expect(result).toMatchObject({error: 'astronautId does not exist', errorCategory: errorCategories.BAD_INPUT});
  });
  test('returns empty object when astronautId exists', () => {
    const result = astronautIdCheck(existAstronaut, 1);
    expect(result).toStrictEqual({});
  });
});