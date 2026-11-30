import { setData } from '../../src/dataStore';
import { DataStore, missionLaunchState } from '../../src/type';
import { launchIdGen } from '../../src/helperFunctionNew';

describe('launchIdGen Test: ', () => {
  test('Returns 1 when there are no launches: ', () => {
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

    expect(launchIdGen()).toBe(1);
  });

  test('Returns max launchId plus 1 when launches exist: ', () => {
    const testStore: DataStore = {
      controlUsers: [],
      missions: [],
      astronauts: [],
      sessionCheckList: {},
      launchVehicles: [],
      payloads: [],
      launches: [
        {
          launchId: 2,
          missionCopy: {
            missionId: 1,
            ownerControlUserId: 111,
            name: 'Mission 1',
            description: 'Test mission',
            target: 'Mars',
            timeCreated: 1,
            timeLastEdited: 1,
            assignedAstronautId: [],
          },
          timeCreated: 1,
          timeLastEdited: 1,
          state: missionLaunchState.READY_TO_LAUNCH,
          assignedLaunchVehicleId: 1,
          remainingLaunchVehicleManeuveringFuel: 10,
          payloadId: 1,
          allocatedAstronauts: [],
          launchCalculationParameters: {
            targetDistance: 1000,
            thrustFuel: 500,
            fuelBurnRate: 20,
            activeGravityForce: 9.8,
          }
        },
        {
          launchId: 7,
          missionCopy: {
            missionId: 2,
            ownerControlUserId: 222,
            name: 'Mission 2',
            description: 'Another mission',
            target: 'Moon',
            timeCreated: 1,
            timeLastEdited: 1,
            assignedAstronautId: [],
          },
          timeCreated: 1,
          timeLastEdited: 1,
          state: missionLaunchState.READY_TO_LAUNCH,
          assignedLaunchVehicleId: 2,
          remainingLaunchVehicleManeuveringFuel: 12,
          payloadId: 2,
          allocatedAstronauts: [],
          launchCalculationParameters: {
            targetDistance: 2000,
            thrustFuel: 600,
            fuelBurnRate: 25,
            activeGravityForce: 9.8,
          }
        }
      ],
    };

    setData(testStore);

    expect(launchIdGen()).toBe(8);
  });
});
