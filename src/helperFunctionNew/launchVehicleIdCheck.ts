/**
 * launchVehicleIdCheck.ts
 *
 * Checks whether the given launch vehicle ID exists in the system
 *
 * @param launchVehicleId
 * @returns true / false
 */
import { getData } from '../dataStore';
import { LaunchVehicle } from '../type';

export function launchVehicleIdCheck(launchVehicleId: number) {
  const data = getData();

  const vehicle = data.launchVehicles.find(
    (vehicle: LaunchVehicle) => vehicle.launchVehicleId === launchVehicleId
  );

  if (vehicle) {
    return true;
  }

  return false;
}
