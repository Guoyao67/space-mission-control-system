
import { getData } from '../dataStore';
import { LaunchCalcParameters } from '../type';

/**
 * Calculates if a launch vehicle can reach its target distance based on fuel, thrust, and total weight.
 *
 * @param {number} launchVehicleId
 * @param {number} payloadWeight
 * @param {number} crewWeight
 * @param {LaunchCalcParameters} launchParams
 * @returns true if the calculated maximum height meets or exceeds the target distance, otherwise false
 */
export function launchCalculationParameterDistanceCheck(launchVehicleId: number, payloadWeight: number, crewWeight: number, launchParams: LaunchCalcParameters): boolean {
  const data = getData();
  const launchVehicle = data.launchVehicles.find((lv) => lv.launchVehicleId === launchVehicleId);

  if (!launchVehicle) {
    return false;
  }

  const combinedWeight = crewWeight + payloadWeight + launchVehicle.launchVehicleWeight;
  const fuelConsumptionTime = launchParams.thrustFuel / launchParams.fuelBurnRate;
  const netForce = launchVehicle.thrustCapacity - (combinedWeight * launchParams.activeGravityForce);
  const acceleration = netForce / combinedWeight;
  const maximumHeight = 0.5 * acceleration * (fuelConsumptionTime ** 2);

  return maximumHeight >= launchParams.targetDistance;
}
