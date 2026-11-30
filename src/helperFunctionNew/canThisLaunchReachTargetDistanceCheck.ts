import createHttpError from 'http-errors';
import { getData } from '../dataStore';
import { launchCalculationParameterDistanceCheck } from './launchCalculationParameterDistanceCheck';
import { launchCalculationParameterInputValidity } from './launchCalculationParameterInputValidity';

/**
 * Checks whether the given launch can reach its target distance,
 * using the actual allocated astronaut weights at LIFTOFF time.
 * If the calculation fails, a FAULT action should be triggered by the caller.
 *
 * @param {number} launchId - the ID of the launch to evaluate
 * @returns {boolean} true if the launch can reach targetDistance, false otherwise
 */
export function canThisLaunchReachTargetDistanceCheck(launchId: number): boolean {
  const data = getData();

  const launch = data.launches.find((l) => l.launchId === launchId);
  if (!launch) {
    throw createHttpError(400, 'Invalid LaunchId');
  }

  const launchVehicle = data.launchVehicles.find(
    (lv) => lv.launchVehicleId === launch.assignedLaunchVehicleId
  );
  if (!launchVehicle) {
    throw createHttpError(400, 'assigned LauchVehicle not found');
  }

  // get total sum for all astronauts
  const crewWeight = launch.allocatedAstronauts.reduce((total, astronautId) => {
    const astronaut = data.astronauts.find((a) => a.astronautId === astronautId);
    return total + (astronaut ? astronaut.weight : 0);
  }, 0);

  // Get payload weight from the stored payload
  const payload = data.payloads.find((p) => p.payloadId === launch.payloadId);
  const payloadWeight = payload ? payload.weight : 0;

  if (!launchCalculationParameterInputValidity(launch.launchCalculationParameters)) {
    throw createHttpError(400, 'Invalid calculation parameters validity');
  }

  if (!launchCalculationParameterDistanceCheck(
    launch.assignedLaunchVehicleId,
    payloadWeight,
    crewWeight,
    launch.launchCalculationParameters
  )) {
    throw createHttpError(400, 'Distance too far for this launch!');
  }

  return true;
}
