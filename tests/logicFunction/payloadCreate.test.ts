import { getData, setData } from '../../src/dataStore';
import { DataStore } from '../../src/type';
import { payloadCreate } from '../../src/helperFunctionNew/payloadCreate';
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

describe('payloadCreate', () => {
  test('creates a new payload and stores it in dataStore', () => {
    const result = payloadCreate(
      sampleData.launches[0].payloadDescription,
      sampleData.launches[0].payloadWeight,
      1
    );

    expect(result).toEqual({
      payloadId: expect.any(Number),
    });

    expect(getData().payloads[0]).toEqual({
      payloadId: expect.any(Number),
      description: sampleData.launches[0].payloadDescription,
      weight: sampleData.launches[0].payloadWeight,
      deployed: false,
    });
  });
});
