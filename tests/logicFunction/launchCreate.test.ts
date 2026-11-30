import { getData, setData } from '../../src/dataStore';
import { launchCreate } from '../../src/launch';
import { DataStore, missionLaunchState } from '../../src/type';
import { sampleData } from '../httpNew/sampleTestData';

const testStore: DataStore = {
  controlUsers: [],
  missions: [
    {
      missionId: 1,
      ownerControlUserId: 111,
      name: sampleData.missions[0].name,
      description: sampleData.missions[0].description,
      target: sampleData.missions[0].target,
      timeCreated: 10,
      timeLastEdited: 10,
      assignedAstronautId: [],
    }
  ],
  astronauts: [],
  sessionCheckList: {},
  launchVehicles: [
    {
      launchVehicleId: 55,
      name: sampleData.launchVehicles[0].name,
      description: sampleData.launchVehicles[0].description,
      maxCrewWeight: sampleData.launchVehicles[0].maxCrewWeight,
      maxPayloadWeight: sampleData.launchVehicles[0].maxPayloadWeight,
      launchVehicleWeight: sampleData.launchVehicles[0].launchVehicleWeight,
      thrustCapacity: sampleData.launchVehicles[0].thrustCapacity,
      maneuveringFuel: sampleData.launchVehicles[0].maneuveringFuel,
      timeAdded: 20,
      timeLastEdited: 20,
      retired: false,
    }
  ],
  payloads: [],
  launches: [],
};

const validPayload = {
  description: sampleData.launches[0].payloadDescription,
  weight: sampleData.launches[0].payloadWeight,
};

const validLaunchParams = {
  targetDistance: sampleData.launches[0].targetDistance,
  thrustFuel: sampleData.launches[0].thrustFuel,
  fuelBurnRate: sampleData.launches[0].fuelBurnRate,
  activeGravityForce: sampleData.launches[0].activeGravityForce,
};

beforeEach(() => {
  setData(structuredClone(testStore));
});

describe('launchCreate Test: ', () => {
  test('Throws when launch vehicle does not exist: ', () => {
    expect(() => launchCreate(111, 1, 999, validPayload, validLaunchParams)).toThrow();
  });

  test('Throws when launch vehicle is retired: ', () => {
    const retiredStore = structuredClone(testStore);
    retiredStore.launchVehicles[0].retired = true;
    setData(retiredStore);

    expect(() => launchCreate(111, 1, 55, validPayload, validLaunchParams)).toThrow();
  });

  test('Throws when launch vehicle is already assigned to an active launch: ', () => {
    const busyStore = structuredClone(testStore);
    busyStore.launches.push({
      launchId: 1,
      missionCopy: structuredClone(testStore.missions[0]),
      timeCreated: 1,
      timeLastEdited: 1,
      state: missionLaunchState.LAUNCHING,
      assignedLaunchVehicleId: 55,
      remainingLaunchVehicleManeuveringFuel: 15,
      payloadId: 10,
      allocatedAstronauts: [],
      launchCalculationParameters: validLaunchParams,
    });
    setData(busyStore);

    expect(() => launchCreate(111, 1, 55, validPayload, validLaunchParams)).toThrow();
  });

  test('Throws when payload weight exceeds launch vehicle limit: ', () => {
    expect(() => launchCreate(
      111,
      1,
      55,
      {
        ...validPayload,
        weight: testStore.launchVehicles[0].maxPayloadWeight + 1,
      },
      validLaunchParams
    )).toThrow();
  });

  test('Creates a launch and stores it in dataStore: ', () => {
    const result = launchCreate(111, 1, 55, validPayload, validLaunchParams);

    expect(result).toEqual({
      launchId: expect.any(Number),
    });

    expect(getData().launches).toHaveLength(1);
    expect(getData().payloads).toHaveLength(1);
    expect(getData().launches[0].state).toBe(missionLaunchState.READY_TO_LAUNCH);
    expect(getData().launches[0].assignedLaunchVehicleId).toBe(55);
  });

  test('Stores a deep copy of the mission in missionCopy: ', () => {
    launchCreate(111, 1, 55, validPayload, validLaunchParams);

    const data = getData();
    data.missions[0].name = 'Updated Mission Name';

    expect(data.launches[0].missionCopy.name).toBe(sampleData.missions[0].name);
  });

  test('Throws when launch calculation parameters are invalid: ', () => {
    expect(() => launchCreate(
      111,
      1,
      55,
      validPayload,
      {
        targetDistance: -1,
        thrustFuel: 500,
        fuelBurnRate: 20,
        activeGravityForce: 9.8,
      }
    )).toThrow();
  });

  test('Throws when target distance is unreachable: ', () => {
    expect(() => launchCreate(
      111,
      1,
      55,
      validPayload,
      {
        targetDistance: 100000000,
        thrustFuel: 500,
        fuelBurnRate: 20,
        activeGravityForce: 9.8,
      }
    )).toThrow();
  });
});
