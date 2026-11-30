/**
 * Checks if the provided maximum crew weight falls within the allowed range.
 *
 * @param {number} maxCrewWeight
 * @returns true if the weight is between 100 and 1000 inclusive, otherwise false
 */
export function launchVehicleCrewWeightValidityCheck(maxCrewWeight: number) : boolean {
  if (maxCrewWeight < 100 || maxCrewWeight > 1000) {
    return false;
  }
  return true;
}
