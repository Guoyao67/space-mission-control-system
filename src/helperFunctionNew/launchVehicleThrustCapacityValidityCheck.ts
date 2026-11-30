/**
 * Checks if the provided thrust capacity falls within the allowed range.
 *
 * @param {number} thrustCapacity
 * @returns true if the capacity is between 100,000 and 10,000,000 inclusive, otherwise false
 */
export function launchVehicleThrustCapacityValidityCheck(thrustCapacity: number) : boolean {
  // thrustCapacity < 100000 or > 10000000
  if (thrustCapacity < 100000 || thrustCapacity > 10000000) {
    return false;
  }
  return true;
}
