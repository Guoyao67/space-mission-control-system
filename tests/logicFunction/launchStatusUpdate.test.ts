import { getData, setData } from '../../src/dataStore';
import { launchStatusUpdate } from '../../src/launch';
import { DataStore, missionLaunchAction, missionLaunchState } from '../../src/type';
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
      allocatedAstronauts: [99, 100],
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

describe('launchStatusUpdate Test: ', () => {
  test('Throws when launchId is invalid: ', () => {
    expect(() => launchStatusUpdate(111, 999, missionLaunchAction.LIFTOFF)).toThrow();
  });

  test('Throws when controlUserId does not own the mission: ', () => {
    expect(() => launchStatusUpdate(999, 1, missionLaunchAction.LIFTOFF)).toThrow();
  });

  test('LIFTOFF moves launch from READY_TO_LAUNCH to LAUNCHING: ', () => {
    const result = launchStatusUpdate(111, 1, missionLaunchAction.LIFTOFF);

    expect(result).toEqual({});
    expect(getData().launches[0].state).toBe(missionLaunchState.LAUNCHING);
  });

  test('LIFTOFF throws when payload cannot be found: ', () => {
    const data = getData();
    data.payloads = [];
    setData(data);

    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.LIFTOFF)).toThrow('Payload not found');
  });

  test('LIFTOFF with unreachable launch parameters moves launch to REENTRY: ', () => {
    const data = getData();
    data.launches[0].launchCalculationParameters.targetDistance = 100000000;
    setData(data);

    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.LIFTOFF))
      .toThrow('Launch parameters unreachable: FAULT triggered');
    expect(getData().launches[0].state).toBe(missionLaunchState.REENTRY);
  });

  test('STABLE_ORBIT moves launch from LAUNCHING to MANEUVERING: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.LAUNCHING;
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.STABLE_ORBIT);

    expect(getData().launches[0].state).toBe(missionLaunchState.MANEUVERING);
  });

  test('STABLE_ORBIT throws when launch is not in LAUNCHING state: ', () => {
    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.STABLE_ORBIT)).toThrow();
  });

  test('CORRECTION deducts fuel and moves launch to LAUNCHING: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.MANEUVERING;
    data.launches[0].remainingLaunchVehicleManeuveringFuel = 10;
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.CORRECTION);

    expect(getData().launches[0].state).toBe(missionLaunchState.LAUNCHING);
    expect(getData().launches[0].remainingLaunchVehicleManeuveringFuel).toBe(7);
  });

  test('CORRECTION throws when launch is not in MANEUVERING state: ', () => {
    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.CORRECTION)).toThrow();
  });

  test('FIRE_THRUSTERS deducts fuel and moves launch to COASTING: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.MANEUVERING;
    data.launches[0].remainingLaunchVehicleManeuveringFuel = 10;
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.FIRE_THRUSTERS);

    expect(getData().launches[0].state).toBe(missionLaunchState.COASTING);
    expect(getData().launches[0].remainingLaunchVehicleManeuveringFuel).toBe(7);
  });

  test('FIRE_THRUSTERS throws when launch is not in MANEUVERING state: ', () => {
    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.FIRE_THRUSTERS)).toThrow();
  });

  test('Low maneuvering fuel during FIRE_THRUSTERS moves launch to REENTRY: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.MANEUVERING;
    data.launches[0].remainingLaunchVehicleManeuveringFuel = 2;
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.FIRE_THRUSTERS);

    expect(getData().launches[0].state).toBe(missionLaunchState.REENTRY);
  });

  test('DEPLOY_PAYLOAD sets payload deployed and moves launch to MISSION_COMPLETE: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.COASTING;
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.DEPLOY_PAYLOAD);

    expect(getData().launches[0].state).toBe(missionLaunchState.MISSION_COMPLETE);
    expect(getData().payloads[0].deployed).toBe(true);
  });

  test('DEPLOY_PAYLOAD throws when payload cannot be found: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.COASTING;
    data.payloads = [];
    setData(data);

    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.DEPLOY_PAYLOAD)).toThrow('Payload not found');
  });

  test('GO_HOME moves launch from MISSION_COMPLETE to REENTRY: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.MISSION_COMPLETE;
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.GO_HOME);

    expect(getData().launches[0].state).toBe(missionLaunchState.REENTRY);
  });

  test('RETURN moves launch from REENTRY to ON_EARTH and clears astronauts: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.REENTRY;
    data.launches[0].allocatedAstronauts = [99, 100];
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.RETURN);

    expect(getData().launches[0].state).toBe(missionLaunchState.ON_EARTH);
    expect(getData().launches[0].allocatedAstronauts).toEqual([]);
  });

  test('FAULT from READY_TO_LAUNCH moves launch to ON_EARTH: ', () => {
    launchStatusUpdate(111, 1, missionLaunchAction.FAULT);

    expect(getData().launches[0].state).toBe(missionLaunchState.ON_EARTH);
  });

  test('FAULT from LAUNCHING moves launch to REENTRY: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.LAUNCHING;
    setData(data);

    launchStatusUpdate(111, 1, missionLaunchAction.FAULT);

    expect(getData().launches[0].state).toBe(missionLaunchState.REENTRY);
  });

  test('FAULT throws when launch is already in REENTRY: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.REENTRY;
    setData(data);

    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.FAULT)).toThrow();
  });

  test('FAULT throws when launch is already in MISSION_COMPLETE: ', () => {
    const data = getData();
    data.launches[0].state = missionLaunchState.MISSION_COMPLETE;
    setData(data);

    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.FAULT)).toThrow();
  });

  test('SKIP_WAITING throws when launch is not in LAUNCHING or MANEUVERING: ', () => {
    expect(() => launchStatusUpdate(111, 1, 'SKIP_WAITING' as missionLaunchAction)).toThrow();
  });

  test('Throws when action is invalid for current state: ', () => {
    expect(() => launchStatusUpdate(111, 1, missionLaunchAction.DEPLOY_PAYLOAD)).toThrow();
  });
});
