import { getData, setData } from '../../src/dataStore';
import { adminLaunchVehicleList } from '../../src/launch';
import { DataStore, missionLaunchState } from '../../src/type';
import { sampleData } from '../httpNew/sampleTestData';

const baseStore: DataStore = {
  controlUsers: [],
  missions: [
    {
      missionId: 1,
      ownerControlUserId: 111,
      name: sampleData.missions[0].name,
      description: sampleData.missions[0].description,
      target: sampleData.missions[0].target,
      timeCreated: 1,
      timeLastEdited: 1,
      assignedAstronautId: [],
    }
  ],
  astronauts: [],
  sessionCheckList: {},
  launchVehicles: [],
  payloads: [
    {
      payloadId: 1,
      description: sampleData.launches[0].payloadDescription,
      weight: sampleData.launches[0].payloadWeight,
      deployed: false,
    }
  ],
  launches: [],
};

beforeEach(() => {
  setData(structuredClone(baseStore));
});

describe('adminLaunchVehicleList Test: ', () => {
  test('Returns empty list when there are no launch vehicles: ', () => {
    expect(adminLaunchVehicleList(111)).toEqual({ launchVehicles: [] });
  });

  test('Returns only non-retired launch vehicles: ', () => {
    const data = getData();
    data.launchVehicles.push(
      {
        launchVehicleId: 1,
        name: sampleData.launchVehicles[0].name,
        description: sampleData.launchVehicles[0].description,
        maxCrewWeight: sampleData.launchVehicles[0].maxCrewWeight,
        maxPayloadWeight: sampleData.launchVehicles[0].maxPayloadWeight,
        launchVehicleWeight: sampleData.launchVehicles[0].launchVehicleWeight,
        thrustCapacity: sampleData.launchVehicles[0].thrustCapacity,
        maneuveringFuel: sampleData.launchVehicles[0].maneuveringFuel,
        timeAdded: 1,
        timeLastEdited: 1,
        retired: false,
      },
      {
        launchVehicleId: 2,
        name: sampleData.launchVehicles[1].name,
        description: sampleData.launchVehicles[1].description,
        maxCrewWeight: sampleData.launchVehicles[1].maxCrewWeight,
        maxPayloadWeight: sampleData.launchVehicles[1].maxPayloadWeight,
        launchVehicleWeight: sampleData.launchVehicles[1].launchVehicleWeight,
        thrustCapacity: sampleData.launchVehicles[1].thrustCapacity,
        maneuveringFuel: sampleData.launchVehicles[1].maneuveringFuel,
        timeAdded: 1,
        timeLastEdited: 1,
        retired: true,
      }
    );
    setData(data);

    expect(adminLaunchVehicleList(111)).toEqual({
      launchVehicles: [
        {
          launchVehicleId: 1,
          name: sampleData.launchVehicles[0].name,
          assigned: false,
        }
      ]
    });
  });

  test('Marks assigned as true when launch vehicle is used by an active launch: ', () => {
    const data = getData();
    data.launchVehicles.push({
      launchVehicleId: 1,
      name: sampleData.launchVehicles[0].name,
      description: sampleData.launchVehicles[0].description,
      maxCrewWeight: sampleData.launchVehicles[0].maxCrewWeight,
      maxPayloadWeight: sampleData.launchVehicles[0].maxPayloadWeight,
      launchVehicleWeight: sampleData.launchVehicles[0].launchVehicleWeight,
      thrustCapacity: sampleData.launchVehicles[0].thrustCapacity,
      maneuveringFuel: sampleData.launchVehicles[0].maneuveringFuel,
      timeAdded: 1,
      timeLastEdited: 1,
      retired: false,
    });

    data.launches.push({
      launchId: 1,
      missionCopy: structuredClone(baseStore.missions[0]),
      timeCreated: 1,
      timeLastEdited: 1,
      state: missionLaunchState.LAUNCHING,
      assignedLaunchVehicleId: 1,
      remainingLaunchVehicleManeuveringFuel: sampleData.launchVehicles[0].maneuveringFuel,
      payloadId: 1,
      allocatedAstronauts: [],
      launchCalculationParameters: {
        targetDistance: sampleData.launches[0].targetDistance,
        thrustFuel: sampleData.launches[0].thrustFuel,
        fuelBurnRate: sampleData.launches[0].fuelBurnRate,
        activeGravityForce: sampleData.launches[0].activeGravityForce,
      }
    });

    setData(data);

    expect(adminLaunchVehicleList(111)).toEqual({
      launchVehicles: [
        {
          launchVehicleId: 1,
          name: sampleData.launchVehicles[0].name,
          assigned: true,
        }
      ]
    });
  });
});
