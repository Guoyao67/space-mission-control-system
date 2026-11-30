import { getData, setData } from '../../src/dataStore';
import { DataStore } from '../../src/type';
import { launchCalculationParameterDistanceCheck } from '../../src/helperFunctionNew';
import { sampleData } from '../httpNew/sampleTestData';

const testStore: DataStore = {
  controlUsers: [],
  missions: [],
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
  payloads: [],
  launches: [],
};

beforeEach(() => {
  setData(structuredClone(testStore));
});

describe('launchCalculationParameterDistanceCheck Test: ', () => {
  test('Returns true when the launch can reach the target distance: ', () => {
    expect(launchCalculationParameterDistanceCheck(
      1,
      sampleData.launches[0].payloadWeight,
      0,
      {
        targetDistance: sampleData.launches[0].targetDistance,
        thrustFuel: sampleData.launches[0].thrustFuel,
        fuelBurnRate: sampleData.launches[0].fuelBurnRate,
        activeGravityForce: sampleData.launches[0].activeGravityForce
      }
    )).toBe(true);
  });

  test('Returns false when the launch cannot reach the target distance: ', () => {
    expect(launchCalculationParameterDistanceCheck(
      1,
      sampleData.launches[0].payloadWeight,
      0,
      {
        targetDistance: 100000000,
        thrustFuel: sampleData.launches[0].thrustFuel,
        fuelBurnRate: sampleData.launches[0].fuelBurnRate,
        activeGravityForce: sampleData.launches[0].activeGravityForce
      }
    )).toBe(false);
  });
});
