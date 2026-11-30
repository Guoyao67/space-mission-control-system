import { setData } from '../../src/dataStore';
import { DataStore } from '../../src/type';
import { genLVID } from '../../src/helperFunctionNew';

describe('genLVID Test: ', () => {
  test('Returns 1 when there are no launch vehicles: ', () => {
    const testStore: DataStore = {
      controlUsers: [],
      missions: [],
      astronauts: [],
      sessionCheckList: {},
      launchVehicles: [],
      payloads: [],
      launches: [],
    };

    setData(testStore);

    expect(genLVID()).toBe(1);
  });

  test('Returns max launchVehicleId plus 1 when launch vehicles exist: ', () => {
    const testStore: DataStore = {
      controlUsers: [],
      missions: [],
      astronauts: [],
      sessionCheckList: {},
      launchVehicles: [
        {
          launchVehicleId: 2,
          name: 'Saturn V',
          description: 'Test vehicle one',
          maxCrewWeight: 500,
          maxPayloadWeight: 1000,
          launchVehicleWeight: 4000,
          thrustCapacity: 1000000,
          maneuveringFuel: 10,
          timeAdded: 1,
          timeLastEdited: 1,
          retired: false,
        },
        {
          launchVehicleId: 8,
          name: 'Falcon Heavy',
          description: 'Test vehicle two',
          maxCrewWeight: 600,
          maxPayloadWeight: 1200,
          launchVehicleWeight: 5000,
          thrustCapacity: 1500000,
          maneuveringFuel: 12,
          timeAdded: 1,
          timeLastEdited: 1,
          retired: false,
        }
      ],
      payloads: [],
      launches: [],
    };

    setData(testStore);

    expect(genLVID()).toBe(9);
  });
});
