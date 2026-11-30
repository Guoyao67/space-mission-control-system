import {
  PayloadInput,
  LaunchCalcParameters,
  Launch,
  missionLaunchState,
  Mission,
  LaunchVehicle,
  missionLaunchAction
} from './type';

import {
  payloadDescriptionValidCheck,
  payloadWeightValidCheck,
  genPayloadId,
  launchIdGen,
  getTime,
  genAllocatedAstronautSummary,
  launchCalculationParameterInputValidity,
  launchCalculationParameterDistanceCheck,
  initializeLAUNCHING,
  initializeMANEUVERING,
  initializeCOASTING,
  initializeMissionComplete,
  initializeReEntry,
  initializeOnEarth,
  checkLaunchIdValidity
} from './helperFunctionNew';

import { getData, setData } from './dataStore';

import HTTPError from 'http-errors';
import createHttpError from 'http-errors';
import { getUserId, missionIdValidity, missionOwnerCheck } from './helperFunction';
import { astronautFormat } from './helperFunction/astronautFormat';
import { saveData } from './dataPersistence';

// payloadCreate
/**
 * Creates and stores a new payload after validating description and weight.
 * * @param {string} description - Description of the payload
 * @param {number} weight - Weight of the payload
 * @param {number} launchVehicleId - ID of the vehicle to check weight compatibility against
 * @returns {{ payloadId: number }}
 */
function payloadCreate(description: string, weight: number, launchVehicleId: number) {
  // 400 check to see if payload description is valid
  if (!payloadDescriptionValidCheck(description)) {
    throw HTTPError(400, `Payload Description: ${description} is not valid`);
  }
  // 400 check to see if payload weight is valid
  if (!payloadWeightValidCheck(weight, launchVehicleId)) {
    throw HTTPError(400, `Payload Weight: ${weight} is not valid for Launch Vehicle: ${launchVehicleId}`);
  }
  // add a payload to dataStore
  const data = getData();
  const payloadId = genPayloadId();
  data.payloads.push({
    payloadId,
    description,
    weight,
    deployed: false
  });
  // return a payloadId
  setData(data);
  saveData();
  return { payloadId };
}

/**
 * Initializes a new mission launch, performing extensive validation on the vehicle availability,
 * mission ownership, and trajectory feasibility.
 * * @param {number} controlUserId - ID of the user creating the launch
 * @param {number} missionId - ID of the parent mission
 * @param {number} launchVehicleId - ID of the vehicle to be used
 * @param {PayloadInput} payload - Object containing payload description and weight
 * @param {LaunchCalcParameters} launchParams - Technical parameters for flight calculation
 * @returns {{ launchId: number }}
 * @throws {HTTPError} 400 if vehicle is retired, active, or parameters are unreachable
 */
export function launchCreate(controlUserId: number,
  missionId: number,
  launchVehicleId: number,
  payload: PayloadInput,
  launchParams: LaunchCalcParameters
) {
  // 401 check to see if controlUserSessionId is valid - should be done in server call
  // 403 check to see if this controlUser has access to this mission - should be done in server call
  missionIdValidity(missionId);
  missionOwnerCheck(missionId, controlUserId);

  const data = getData();
  const launchVehicle = data.launchVehicles.find((lv) => lv.launchVehicleId === launchVehicleId);

  // 400 check to see if launchVehicleId is valid
  // - check if it is a value that exists in the datastore
  // - check that it is not in a retired state
  // - check that is is not in another launch that is in any state other than 'ON_EARTH' <- which means the launch is completed.
  if (!launchVehicle) {
    throw HTTPError(400, `LaunchVehicleId ${launchVehicleId} is not valid`);
  }

  if (launchVehicle.retired) {
    throw HTTPError(400, `LaunchVehicleId ${launchVehicleId} is retired`);
  }

  const activeLaunchUsingVehicle = data.launches.find(
    (launch) => launch.assignedLaunchVehicleId === launchVehicleId && launch.state !== missionLaunchState.ON_EARTH
  );

  if (activeLaunchUsingVehicle) {
    throw HTTPError(400, `LaunchVehicleId ${launchVehicleId} is already assigned to an active launch`);
  }

  // 400 check to see if any launchCalcParameters < 0
  // 400 check to see if fuelBurnRate > thrustFuel
  // 400 check to see if your target distance is reachable with these parameters (and crewWeight of 0)
  if (!launchCalculationParameterInputValidity(launchParams)) {
    throw HTTPError(400, 'Launch calculation parameters are invalid');
  }

  if (!launchCalculationParameterDistanceCheck(launchVehicleId, payload.weight, 0, launchParams)) {
    throw HTTPError(400, 'Launch vehicle cannot reach the target distance with these parameters');
  }

  // everything ok, now you can create a launch
  // first create a payload and use that payloadId
  const payloadObject = payloadCreate(payload.description, payload.weight, launchVehicleId);
  // 1. Remember - need a DEEP COPY of your Mission so that if a mission gets changed, then the Launch Copy does not change

  // add to dataStore, and setData()
  const updatedData = getData();
  const launchId = launchIdGen();
  const creationTime = getTime();
  const newLaunch: Launch = {
    launchId: launchId,
    missionCopy: structuredClone(updatedData.missions.find((m) => m.missionId === missionId)) as Mission,
    timeCreated: creationTime,
    timeLastEdited: creationTime,
    state: missionLaunchState.READY_TO_LAUNCH,
    assignedLaunchVehicleId: launchVehicleId,
    remainingLaunchVehicleManeuveringFuel: structuredClone((updatedData.launchVehicles.find((lv) => lv.launchVehicleId === launchVehicleId) as LaunchVehicle).maneuveringFuel),
    payloadId: payloadObject.payloadId,
    allocatedAstronauts: [],
    launchCalculationParameters: launchParams
  };

  updatedData.launches.push(newLaunch);
  setData(updatedData);
  saveData();

  return { launchId: launchId };
}

/**
 * Retrieves detailed information about a specific launch, including a snapshot of the
 * mission, vehicle status, and allocated crew.
 * * @param {number} controlUserId - ID of the requesting user
 * @param {number} missionId - ID of the mission the launch belongs to
 * @param {number} launchId - ID of the launch to query
 * @returns {Object} Comprehensive launch details including missionCopy and payload info
 */
export function launchInfo(controlUserId: number,
  missionId: number,
  launchId: number
) {
  // these checks can be done in server.ts
  // 401 check to see if controlUserId is valid
  // 403 check to see if this controlUser has access to this mission

  // everything is ok
  // prepare the launchInfo
  // return the launchInfo object
  const data = getData();

  const thisLaunch = data.launches.find((l) => l.launchId === launchId);
  if (!thisLaunch) throw createHttpError(400, 'Launch not found');
  if (thisLaunch.missionCopy.missionId !== missionId) {
    throw createHttpError(400, 'Invalid launchId: launch does not belong to this mission');
  }

  const thislaunchVehicle = data.launchVehicles.find((lv) => lv.launchVehicleId === thisLaunch.assignedLaunchVehicleId);
  const thisPayload = data.payloads.find((p) => p.payloadId === thisLaunch.payloadId);
  if (!thislaunchVehicle) throw createHttpError(400, 'LaunchVehicle not found');
  if (!thisPayload) throw createHttpError(400, 'Payload not found');

  missionIdValidity(thisLaunch.missionCopy.missionId);
  missionOwnerCheck(thisLaunch.missionCopy.missionId, controlUserId);

  return {
    launchId: thisLaunch.launchId,
    missionCopy: {
      missionId: thisLaunch.missionCopy.missionId,
      name: thisLaunch.missionCopy.name,
      timeCreated: thisLaunch.missionCopy.timeCreated,
      timeLastEdited: thisLaunch.missionCopy.timeLastEdited,
      description: thisLaunch.missionCopy.description,
      target: thisLaunch.missionCopy.target,
      assignedAstronauts: thisLaunch.missionCopy.assignedAstronautId.map(ast => ({
        astronautId: ast,
        designation: astronautFormat(ast) as string
      }))
    },
    timeCreated: thisLaunch.timeCreated,
    state: thisLaunch.state,
    launchVehicle: {
      launchVehicleId: thisLaunch.assignedLaunchVehicleId,
      name: thislaunchVehicle.name,
      maneuveringFuelRemaining: thisLaunch.remainingLaunchVehicleManeuveringFuel
    },
    payload: thisPayload,
    allocatedAstronauts: genAllocatedAstronautSummary(thisLaunch.allocatedAstronauts),
    launchCalculationParameters: thisLaunch.launchCalculationParameters
  };
}

/**
 * Manages the state machine transitions for a launch based on specific actions (e.g., LIFTOFF, DEPLOY).
 * Handles fuel deduction, safety checks (FAULT triggers), and final mission completion logic.
 * * @param {number} controlUserId - ID of the user performing the update
 * @param {number} launchId - ID of the launch to update
 * @param {missionLaunchAction} newAction - The action to trigger a state change
 * @returns {Record<string, never>}
 * @throws {HTTPError} 400 if the action is invalid for the current state or fuel is insufficient
 */
export function launchStatusUpdate(controlUserId: number, launchId: number, newAction: missionLaunchAction): Record<string, never> {
  const data = getData();
  const launch = data.launches.find((singleLaunch) => singleLaunch.launchId === launchId);

  if (!launch) {
    throw HTTPError(400, 'invalid launchId');
  }

  missionIdValidity(launch.missionCopy.missionId);
  missionOwnerCheck(launch.missionCopy.missionId, controlUserId);

  const badActionForStateError = (action: missionLaunchAction, state: missionLaunchState) => {
    throw HTTPError(400, `invalid action: Cannot do action ${action} in state ${state}`);
  };

  const hasEnoughManeuveringFuel = () => launch.remainingLaunchVehicleManeuveringFuel >= 3;

  const getAllocatedCrewWeight = () => data.astronauts.filter((astronaut) => launch.allocatedAstronauts.includes(astronaut.astronautId)).reduce((sum, astronaut) => sum + astronaut.weight, 0);

  const deductManeuveringFuel = () => {
    launch.remainingLaunchVehicleManeuveringFuel -= 3;
    launch.timeLastEdited = getTime();
  };

  const deployPayload = () => {
    const payload = data.payloads.find((singlePayload) => singlePayload.payloadId === launch.payloadId);
    if (!payload) {
      throw HTTPError(400, 'Payload not found');
    }
    payload.deployed = true;
  };

  switch (newAction) {
    case missionLaunchAction.LIFTOFF:
      if (launch.state === missionLaunchState.READY_TO_LAUNCH) {
        const payload = data.payloads.find((singlePayload) => singlePayload.payloadId === launch.payloadId);
        if (!payload) {
          throw HTTPError(400, 'Payload not found');
        }

        if (!launchCalculationParameterDistanceCheck(
          launch.assignedLaunchVehicleId,
          payload.weight,
          getAllocatedCrewWeight(),
          launch.launchCalculationParameters
        )) {
          launchStatusUpdate(controlUserId, launchId, missionLaunchAction.FAULT);
          throw HTTPError(400, 'Launch parameters unreachable: FAULT triggered');
        } else {
          initializeLAUNCHING(launch);
        }
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    case missionLaunchAction.STABLE_ORBIT:
      if (launch.state === missionLaunchState.LAUNCHING) {
        initializeMANEUVERING(launch);
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    case missionLaunchAction.CORRECTION:
      if (launch.state === missionLaunchState.MANEUVERING) {
        if (!hasEnoughManeuveringFuel()) {
          launchStatusUpdate(controlUserId, launchId, missionLaunchAction.FAULT);
          throw HTTPError(400, 'Insufficient maneuvering fuel: FAULT triggered');
        } else {
          deductManeuveringFuel();
          initializeLAUNCHING(launch);
        }
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    case missionLaunchAction.FIRE_THRUSTERS:
      if (launch.state === missionLaunchState.MANEUVERING) {
        if (!hasEnoughManeuveringFuel()) {
          launchStatusUpdate(controlUserId, launchId, missionLaunchAction.FAULT);
          throw HTTPError(400, 'Insufficient maneuvering fuel: FAULT triggered');
        } else {
          deductManeuveringFuel();
          initializeCOASTING(launch);
        }
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    case missionLaunchAction.DEPLOY_PAYLOAD:
      if (launch.state === missionLaunchState.COASTING) {
        deployPayload();
        initializeMissionComplete(launch);
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    case missionLaunchAction.GO_HOME:
      if (launch.state === missionLaunchState.MISSION_COMPLETE) {
        initializeReEntry(launch);
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    case missionLaunchAction.RETURN:
      if (launch.state === missionLaunchState.REENTRY) {
        initializeOnEarth(launch);
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    case missionLaunchAction.FAULT:
      if (launch.state === missionLaunchState.REENTRY || launch.state === missionLaunchState.MISSION_COMPLETE) {
        badActionForStateError(newAction, launch.state);
      } else if (launch.state === missionLaunchState.READY_TO_LAUNCH) {
        initializeOnEarth(launch);
      } else {
        initializeReEntry(launch);
      }
      break;

    case 'SKIP_WAITING' as missionLaunchAction:
      if (launch.state === missionLaunchState.LAUNCHING) {
        initializeMANEUVERING(launch);
      } else if (launch.state === missionLaunchState.MANEUVERING) {
        initializeCOASTING(launch);
      } else {
        badActionForStateError(newAction, launch.state);
      }
      break;

    default:
      throw HTTPError(400, `unkown action: ${newAction}`);
  }

  setData(data);
  saveData();
  return {};
}

/**
 * Lists all available (non-retired) launch vehicles and indicates if they are currently assigned.
 * * @param {number} controlUserId - ID of the requesting user
 * @returns {{ launchVehicles: object[] }}
 */
export function adminLaunchVehicleList(controlUserId: number): { launchVehicles: object[] } {
  const data = getData();

  const launchVehicles = data.launchVehicles
    .filter((launchVehicle) => launchVehicle.retired === false)
    .map((launchVehicle) => {
      const assigned = data.launches.some(
        (launch) =>
          launch.assignedLaunchVehicleId === launchVehicle.launchVehicleId &&
          launch.state !== missionLaunchState.ON_EARTH
      );

      return {
        launchVehicleId: launchVehicle.launchVehicleId,
        name: launchVehicle.name,
        assigned
      };
    });

  return { launchVehicles };
}

/**
 * Filters and categorizes launches owned by the user into active and completed lists.
 * * @param {number} controlUserId - ID of the requesting user
 * @returns {{ activeLaunches: number[], completedLaunches: number[] }}
 */
export function adminLaunchList(controlUserId: number): { activeLaunches: number[], completedLaunches: number[] } {
  const data = getData();

  const launchesForUser = data.launches.filter(
    (launch) => launch.missionCopy.ownerControlUserId === controlUserId
  );

  const activeLaunches = launchesForUser
    .filter((launch) => launch.state !== missionLaunchState.ON_EARTH)
    .map((launch) => launch.launchId);

  const completedLaunches = launchesForUser
    .filter((launch) => launch.state === missionLaunchState.ON_EARTH)
    .map((launch) => launch.launchId);

  return { activeLaunches, completedLaunches };
}

/**
 * Allocates an astronaut to a launch, ensuring they belong to the mission, are not
 * already flying, and do not exceed the vehicle's weight capacity.
 * * @param {number} controlUserId - ID of the requesting user
 * @param {number} missionId - ID of the mission
 * @param {number} launchId - ID of the launch
 * @param {number} astronautId - ID of the astronaut to allocate
 * @returns {Record<string, never>}
 * @throws {HTTPError} 400 if astronaut is busy, unassigned, or exceeds weight limits
 */
export function adminLaunchAstronautAllocate(
  controlUserId: number,
  missionId: number,
  launchId: number,
  astronautId: number
): Record<string, never> {
  const data = getData();

  missionIdValidity(missionId);
  missionOwnerCheck(missionId, controlUserId);

  const astronaut = data.astronauts.find((a) => a.astronautId === astronautId);
  if (!astronaut) {
    throw HTTPError(400, `invalid astronautId: ${astronautId}`);
  }

  if (!checkLaunchIdValidity(launchId)) {
    throw HTTPError(400, `invalid launchId: ${launchId}`);
  }

  const launch = data.launches.find((l) => l.launchId === launchId) as Launch;

  if (launch.missionCopy.missionId !== missionId) {
    throw HTTPError(400, 'launch does not belong to this mission');
  }

  if (astronaut.assignedMissionId !== missionId) {
    throw HTTPError(400, `astronaut ${astronautId} is not assigned to this mission`);
  }

  const astronautAllocatedElsewhere = data.launches.some(
    (singleLaunch) =>
      singleLaunch.launchId !== launchId &&
      singleLaunch.state !== missionLaunchState.ON_EARTH &&
      singleLaunch.allocatedAstronauts.includes(astronautId)
  );

  if (astronautAllocatedElsewhere) {
    throw HTTPError(400, `astronaut ${astronautId} is already in another active launch`);
  }

  if (launch.allocatedAstronauts.includes(astronautId)) {
    throw HTTPError(400, `astronaut ${astronautId} is already allocated to this launch`);
  }

  const launchVehicle = data.launchVehicles.find((lv) => lv.launchVehicleId === launch.assignedLaunchVehicleId);
  if (!launchVehicle) {
    throw HTTPError(400, 'launch vehicle for this launch does not exist');
  }

  const currentCrewWeight = launch.allocatedAstronauts
    .map((id) => data.astronauts.find((a) => a.astronautId === id))
    .filter((a): a is NonNullable<typeof a> => a !== undefined)
    .reduce((sum, a) => sum + a.weight, 0);

  const newCrewWeight = currentCrewWeight + astronaut.weight;
  if (newCrewWeight > launchVehicle.maxCrewWeight) {
    throw HTTPError(400, 'allocating this astronaut exceeds launch vehicle maxCrewWeight');
  }

  launch.allocatedAstronauts.push(astronautId);
  launch.timeLastEdited = getTime();
  setData(data);
  saveData();

  return {};
}

/**
 * Removes an astronaut from a launch's crew list, provided the launch is not currently in progress.
 * * @param {string} controlUserSessionId - Session token of the requesting user
 * @param {number} missionId - ID of the mission
 * @param {number} launchId - ID of the launch
 * @param {number} astronautId - ID of the astronaut to deallocate
 * @returns {Record<string, never>}
 * @throws {HTTPError} 400 if launch is in progress or astronaut is not found
 * @throws {HTTPError} 403 if the user is not the mission owner
 */
export function launchAstronautDeallocate(controlUserSessionId: string, missionId: number, launchId: number, astronautId: number) {
  const data = getData();

  const controlUserId = getUserId(controlUserSessionId);

  const mission = data.missions.find(m => m.missionId === missionId);

  if (mission === undefined) {
    throw createHttpError(400, 'Mission does not exist');
  }

  if (mission.ownerControlUserId !== controlUserId) {
    throw createHttpError(403, 'Not owner of the mission');
  }

  const launch = data.launches.find(l => l.launchId === launchId);

  if (launch === undefined) {
    throw createHttpError(400, 'Launch does not exist');
  }

  if (launch.missionCopy.missionId !== missionId) {
    throw createHttpError(400, 'Launch does not belong to this mission');
  }

  const index = launch.allocatedAstronauts.indexOf(astronautId);
  if (index === -1) {
    throw createHttpError(400, 'Astronaut is not allocated to this launch');
  }

  if (launch.state !== missionLaunchState.READY_TO_LAUNCH && launch.state !== missionLaunchState.ON_EARTH) {
    throw createHttpError(400, 'Launch is in progress');
  }

  launch.allocatedAstronauts.splice(index, 1);
  setData(data);
  saveData();

  return {};
}
