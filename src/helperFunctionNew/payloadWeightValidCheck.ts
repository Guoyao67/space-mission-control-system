/**
 * payloadWeightValidCheck.ts
 *
 * a helper function that checks for payload weight falling into parameters
 *
 * @param payloadWeight
 * @param launchVehicleId
 * @returns boolean (true/ false)
 */
import { getData } from '../dataStore';
import { LaunchVehicle } from '../type';

export function payloadWeightValidCheck(payloadWeight: number, launchVehicleId: number) {
  const data = getData();

  const vehicle = data.launchVehicles.find(
    (vehicle: LaunchVehicle) => vehicle.launchVehicleId === launchVehicleId
  );

  if (vehicle === undefined) return false;

  return payloadWeight > 0 && payloadWeight <= vehicle.maxPayloadWeight;
}
