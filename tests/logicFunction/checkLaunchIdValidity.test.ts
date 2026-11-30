import { getData, setData } from '../../src/dataStore';
import { checkLaunchIdValidity } from '../../src/helperFunctionNew';
import { DataStore, missionLaunchState } from '../../src/type';
import { sampleData } from '../httpNew/sampleTestData';

const buildStore = (): DataStore => ({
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
  launchVehicles: [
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
    }
  ],
  payloads: [
    {
      payloadId: 1,
      description: sampleData.launches[0].payloadDescription,
      weight: sampleData.launches[0].payloadWeight,
      deployed: false,
    }
  ],
  launches: [
    {
      launchId: 1,
      missionCopy: {
        missionId: 1,
        ownerControlUserId: 111,
        name: sampleData.missions[0].name,
        description: sampleData.missions[0].description,
        target: sampleData.missions[0].target,
        timeCreated: 1,
        timeLastEdited: 1,
        assignedAstronautId: [],
      },
      timeCreated: 1,
      timeLastEdited: 1,
      state: missionLaunchState.READY_TO_LAUNCH,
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
    }
  ],
});

beforeEach(() => {
  setData(buildStore());
});

describe('checkLaunchIdValidity Test: ', () => {
  test('Returns true for an existing launchId: ', () => {
    expect(checkLaunchIdValidity(1)).toBe(true);
  });

  test('Returns false for a non-existing launchId: ', () => {
    expect(checkLaunchIdValidity(9999)).toBe(false);
  });

  test('Returns false when there are no launches: ', () => {
    const data = getData();
    data.launches = [];
    setData(data);

    expect(checkLaunchIdValidity(1)).toBe(false);
  });
});
