
/**
 * Checks if the provided maneuvering fuel amount falls within the allowed range.
 *
 * @param {number} maneuveringFuel
 * @returns true if the fuel amount is between 10 and 100 inclusive, otherwise false
 */
export function launchVehicleManeuveringFuelValidityCheck(maneuveringFuel: number) : boolean {
  // maneuveringFuel < 10 or > 100
  if (maneuveringFuel < 10 || maneuveringFuel > 100) {
    return false;
  }
  return true;
}
