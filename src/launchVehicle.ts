// You can change these import targets when you adapt this code into your own
import { LaunchVehicle, missionLaunchState } from './type';
import { getData, setData } from './dataStore';
import {
  launchVehicleNameValidityCheck,
  launchVehicleDescriptionValidityCheck,
  launchVehicleCrewWeightValidityCheck,
  launchVehiclePayloadWeightValidityCheck,
  genLVID,
  getTime,
  genLVLaunchSummary,
  launchVehicleWeightValidityCheck,
  launchVehicleThrustCapacityValidityCheck,
  launchVehicleManeuveringFuelValidityCheck
} from './helperFunctionNew/';

import HTTPError from 'http-errors';
import { saveData } from './dataPersistence';

// logic functions

/**
 * Creates a new launch vehicle after validating all technical specifications and
 * capacity constraints.
 * * @param {string} name - Name of the vehicle
 * @param {string} description - Vehicle description
 * @param {number} maxCrewWeight - Maximum allowable astronaut weight
 * @param {number} maxPayloadWeight - Maximum allowable payload weight
 * @param {number} launchVehicleWeight - Dry weight of the vehicle
 * @param {number} thrustCapacity - Total thrust power
 * @param {number} maneuveringFuel - Starting fuel for orbital maneuvers
 * @returns {{ launchVehicleId: number }} Unique ID of the created vehicle
 * @throws {HTTPError} 400 if any validation check fails
 */
export function launchVehicleCreate(
  name: string,
  description: string,
  maxCrewWeight: number,
  maxPayloadWeight: number,
  launchVehicleWeight: number,
  thrustCapacity: number,
  maneuveringFuel: number) {
  // 401 check should have been done in a call from the server before we got to the logic - so we do not need to do it here.

  if (!launchVehicleNameValidityCheck(name)) {
    throw HTTPError(400, `${name} is not a valid name for a launch Vehicle`);
  }
  if (!launchVehicleDescriptionValidityCheck(description)) {
    throw HTTPError(400, `${description} is not a valid description for a launch Vehicle`);
  }
  if (!launchVehicleCrewWeightValidityCheck(maxCrewWeight)) {
    throw HTTPError(400, `${maxCrewWeight} is not a valid crew weight for a launch Vehicle`);
  }
  if (!launchVehiclePayloadWeightValidityCheck(maxPayloadWeight)) {
    throw HTTPError(400, `${maxPayloadWeight} is not a valid payload weight for a launch Vehicle`);
  }
  if (!launchVehicleWeightValidityCheck(launchVehicleWeight)) {
    throw HTTPError(400, `${launchVehicleWeight} is not a valid launch vehicle weight for a launch Vehicle`);
  }
  if (!launchVehicleThrustCapacityValidityCheck(thrustCapacity)) {
    throw HTTPError(400, `${thrustCapacity} is not a valid thrustCapacity for a launch Vehicle`);
  }
  if (!launchVehicleManeuveringFuelValidityCheck(maneuveringFuel)) {
    throw HTTPError(400, `${maneuveringFuel} is not a valid maneuveringFuel for a launch vehicle`);
  }

  const data = getData();

  const launchVehicleId = genLVID();

  const currentTime = getTime();

  const newLaunchVehicle: LaunchVehicle = {
    launchVehicleId,
    name,
    description,
    maxCrewWeight,
    maxPayloadWeight,
    launchVehicleWeight,
    thrustCapacity,
    maneuveringFuel,
    timeAdded: currentTime,
    timeLastEdited: currentTime,
    retired: false
  };

  data.launchVehicles.push(newLaunchVehicle);
  setData(data);
  saveData();

  return { launchVehicleId };
}

/**
 * Retrieves detailed information for a specific launch vehicle, including a
 * history of its associated launches.
 * * @param {number} launchVehicleId - ID of the vehicle to query
 * @returns {Object} Comprehensive vehicle details and launch summary
 * @throws {HTTPError} 400 if the launchVehicleId is invalid
 */
export function launchVehicleInfo(launchVehicleId: number) {
  // check if launchVehicleId is valid
  const data = getData();

  const launchVehicle = data.launchVehicles.find(
    (lv) => lv.launchVehicleId === launchVehicleId
  );

  if (!launchVehicle) {
    throw HTTPError(400, 'Invalid launch vehicle id');
  }

  return {
    launchVehicleId: launchVehicle.launchVehicleId,
    name: launchVehicle.name,
    timeAdded: launchVehicle.timeAdded,
    timeLastEdited: launchVehicle.timeLastEdited,
    maxCrewWeight: launchVehicle.maxCrewWeight,
    maxPayloadWeight: launchVehicle.maxPayloadWeight,
    launchVehicleWeight: launchVehicle.launchVehicleWeight,
    thrustCapacity: launchVehicle.thrustCapacity,
    startingManeuveringFuel: launchVehicle.maneuveringFuel,
    retired: launchVehicle.retired,
    launches: genLVLaunchSummary(launchVehicleId)
  };
}

/**
 * Sets a launch vehicle's status to retired, preventing it from being used in future
 * launches. Vehicles currently in an active mission cannot be retired.
 * * @param {number} launchVehicleId - ID of the vehicle to retire
 * @returns {Record<string, never>}
 * @throws {HTTPError} 400 if ID is invalid or the vehicle is currently active in a launch
 */
export function launchVehicleRetire(launchVehicleId: number) {
  const data = getData();

  const lv = data.launchVehicles.find((lv) => lv.launchVehicleId === launchVehicleId);
  if (!lv) {
    throw HTTPError(400, `${launchVehicleId} is not a valid launch vehicle id`);
  }

  // Check if the launch vehicle is currently in an active launch (state !== 'ON_EARTH')
  const isActive = data.launches.some(
    (l) => l.assignedLaunchVehicleId === launchVehicleId && l.state !== missionLaunchState.ON_EARTH
  );
  if (isActive) {
    throw HTTPError(400, `Launch vehicle ${launchVehicleId} is currently assigned to an active launch`);
  }

  lv.retired = true;
  lv.timeLastEdited = getTime();

  setData(data);
  saveData();
  return {};
}

/**
 * Updates the technical specifications and name of an existing launch vehicle.
 * Modifications are only permitted if the vehicle is not currently assigned to an active mission.
 * * @param {number} launchVehicleId - ID of the vehicle to update
 * @param {string} name - New name
 * @param {string} description - New description
 * @param {number} maxCrewWeight - New max crew weight
 * @param {number} maxPayloadWeight - New max payload weight
 * @param {number} launchVehicleWeight - New vehicle weight
 * @param {number} thrustCapacity - New thrust capacity
 * @param {number} maneuveringFuel - New maneuvering fuel amount
 * @returns {Record<string, never>}
 * @throws {HTTPError} 400 if vehicle is active or any new parameters fail validation
 */
export function launchVehicleUpdate(
  launchVehicleId: number,
  name: string,
  description: string,
  maxCrewWeight: number,
  maxPayloadWeight: number,
  launchVehicleWeight: number,
  thrustCapacity: number,
  maneuveringFuel: number
) {
  const data = getData();

  const lv = data.launchVehicles.find((lv) => lv.launchVehicleId === launchVehicleId);
  if (!lv) {
    throw HTTPError(400, `${launchVehicleId} is not a valid launch vehicle id`);
  }

  // Check if the launch vehicle is currently in an active launch
  const isActive = data.launches.some(
    (l) => l.assignedLaunchVehicleId === launchVehicleId && l.state !== missionLaunchState.ON_EARTH
  );
  if (isActive) {
    throw HTTPError(400, `Launch vehicle ${launchVehicleId} is currently assigned to an active launch`);
  }

  // Validation checks
  if (!launchVehicleNameValidityCheck(name)) {
    throw HTTPError(400, `${name} is not a valid name for a launch Vehicle`);
  }
  if (!launchVehicleDescriptionValidityCheck(description)) {
    throw HTTPError(400, `${description} is not a valid description for a launch Vehicle`);
  }
  if (!launchVehicleCrewWeightValidityCheck(maxCrewWeight)) {
    throw HTTPError(400, `${maxCrewWeight} is not a valid crew weight for a launch Vehicle`);
  }
  if (!launchVehiclePayloadWeightValidityCheck(maxPayloadWeight)) {
    throw HTTPError(400, `${maxPayloadWeight} is not a valid payload weight for a launch Vehicle`);
  }
  if (!launchVehicleWeightValidityCheck(launchVehicleWeight)) {
    throw HTTPError(400, `${launchVehicleWeight} is not a valid launch vehicle weight for a launch Vehicle`);
  }
  if (!launchVehicleThrustCapacityValidityCheck(thrustCapacity)) {
    throw HTTPError(400, `${thrustCapacity} is not a valid thrustCapacity for a launch Vehicle`);
  }
  if (!launchVehicleManeuveringFuelValidityCheck(maneuveringFuel)) {
    throw HTTPError(400, `${maneuveringFuel} is not a valid maneuveringFuel for a launch vehicle`);
  }

  // Update properties
  lv.name = name;
  lv.description = description;
  lv.maxCrewWeight = maxCrewWeight;
  lv.maxPayloadWeight = maxPayloadWeight;
  lv.launchVehicleWeight = launchVehicleWeight;
  lv.thrustCapacity = thrustCapacity;
  lv.maneuveringFuel = maneuveringFuel;
  lv.timeLastEdited = getTime();

  setData(data);
  saveData();
  return {};
}
