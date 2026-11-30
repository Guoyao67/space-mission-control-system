import { getData, setData } from '../dataStore.js';
import { missionIdGen } from '../helperFunction/index.js';

/*
  Tests for missionIdGen:
  - missionIdGen returns (max existing missionId) + 1 based on dataStore.missions.
  - If there are no missions, it returns 1.
*/

beforeEach(() => {
  setData({
    controlUsers: [],
    missions: [],
  });
});

describe('helperFunction: missionIdGen', () => {
  test('returns 1 when there are no missions', () => {
    expect(missionIdGen()).toBe(1);
  });

  test('returns max missionId + 1 when missions already exist', () => {
    const store = getData();
    store.missions.push({ missionId: 1 });
    store.missions.push({ missionId: 5 });
    store.missions.push({ missionId: 3 });
    setData(store);

    expect(missionIdGen()).toBe(6);
  });

  test('ignores non-number missionId values (only considers numeric missionId)', () => {
    const store = getData();
    store.missions.push({ missionId: '7' }); // string, should be ignored
    store.missions.push({ missionId: 4 }); // number, should be used
    setData(store);

    expect(missionIdGen()).toBe(5);
  });
});
