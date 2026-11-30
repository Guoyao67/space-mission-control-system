import { initializeOnEarth } from '../../src/helperFunctionNew';
import { Launch, missionLaunchState } from '../../src/type';
import { sampleData } from '../httpNew/sampleTestData';

describe('initializeON_EARTH Test: ', () => {
  test('Updates launch state to ON_EARTH and clears allocated astronauts: ', () => {
    const launch: Launch = {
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
      timeCreated: 100,
      timeLastEdited: 100,
      state: missionLaunchState.REENTRY,
      assignedLaunchVehicleId: 1,
      remainingLaunchVehicleManeuveringFuel: sampleData.launchVehicles[0].maneuveringFuel,
      payloadId: 1,
      allocatedAstronauts: [1, 2],
      launchCalculationParameters: {
        targetDistance: sampleData.launches[0].targetDistance,
        thrustFuel: sampleData.launches[0].thrustFuel,
        fuelBurnRate: sampleData.launches[0].fuelBurnRate,
        activeGravityForce: sampleData.launches[0].activeGravityForce,
      }
    };

    const updatedLaunch = initializeOnEarth(launch);

    expect(updatedLaunch.state).toBe(missionLaunchState.ON_EARTH);
    expect(updatedLaunch.allocatedAstronauts).toEqual([]);
    expect(updatedLaunch.timeLastEdited).toBeGreaterThanOrEqual(100);
  });
});
