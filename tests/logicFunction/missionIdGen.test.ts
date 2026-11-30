import { getData, setData } from '../../src/dataStore';
import { missionIdGen } from '../../src/helperFunction/index';
import { clear } from '../../src/other';

/*
  Tests for missionIdGen:
  - missionIdGen returns (max existing missionId) + 1 based on dataStore.missions.
  - If there are no missions, it returns 1.
*/

beforeEach(() => {
  clear();
});

describe('helperFunction: missionIdGen', () => {
  test('returns 1 when there are no missions', () => {
    expect(missionIdGen()).toBe(1);
  });

  test('returns max missionId + 1 when missions already exist', () => {
    const store = getData();
    store.missions.push({
      missionId: 1,
      ownerControlUserId: 333, 

      name: 'Jupiter',
      description:
        '...',
      target: 'Earth',

      
      timeCreated: 333,
      timeLastEdited: 632,
      assignedAstronautId:[888]
    });
    store.missions.push({
      missionId: 5,
      ownerControlUserId: 333, 

      name: 'Jupiter',
      description:
        '...',
      target: 'Earth',

      
      timeCreated: 333,
      timeLastEdited: 632,
      assignedAstronautId:[999]
    });
    store.missions.push({
      missionId: 3,
      ownerControlUserId: 333, 

      name: 'Jupiter',
      description:
        '...',
      target: 'Earth',

      
      timeCreated: 333,
      timeLastEdited: 632,
      assignedAstronautId:[222]
    });
    setData(store);

    expect(missionIdGen()).toBe(6);
  });

  test('ignores non-number missionId values (only considers numeric missionId)', () => {
    const store = getData();
    store.missions.push({
      missionId: '7' as unknown as number,
      ownerControlUserId: 333, 

      name: 'Jupiter',
      description:
        '...',
      target: 'Earth',

      
      timeCreated: 333,
      timeLastEdited: 632,
      assignedAstronautId:[888]
    }); // string, should be ignored
    store.missions.push({
      missionId: 4,
      ownerControlUserId: 333, 

      name: 'Jupiter',
      description:
        '...',
      target: 'Earth',

      
      timeCreated: 333,
      timeLastEdited: 632,
      assignedAstronautId:[888]
    }); // number, should be used
    setData(store);

    expect(missionIdGen()).toBe(5);
  });
});
