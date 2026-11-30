import { initializeMissionComplete } from '../../src/helperFunctionNew';
import { Launch, missionLaunchState } from '../../src/type';
import { sampleData } from '../httpNew/sampleTestData';

describe('initializeMISSION_COMPLETE Test: ', () => {
  test('Updates launch state to MISSION_COMPLETE: ', () => {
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
      state: missionLaunchState.COASTING,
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
    };

    const updatedLaunch = initializeMissionComplete(launch);

    expect(updatedLaunch.state).toBe(missionLaunchState.MISSION_COMPLETE);
    expect(updatedLaunch.timeLastEdited).toBeGreaterThanOrEqual(100);
  });
});
