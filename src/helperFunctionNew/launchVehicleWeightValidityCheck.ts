/**
 * Checks if the provided launch vehicle weight falls within the allowed range.
 *
 * @param {number} launchVehicleWeight
 * @returns true if the weight is between 1000 and 100,000 inclusive, otherwise false
 */
export function launchVehicleWeightValidityCheck(launchVehicleWeight: number): boolean {
  // launch vehicle weight must be between 1000 and 100000.
  if (launchVehicleWeight < 1000 || launchVehicleWeight > 100000) {
    return false;
  }
  return true;
}
