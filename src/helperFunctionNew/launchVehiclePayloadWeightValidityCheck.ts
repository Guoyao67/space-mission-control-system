/**
 * Checks if the provided maximum payload weight falls within the allowed range.
 *
 * @param {number} maxPayloadWeight
 * @returns true if the weight is between 100 and 1000 inclusive, otherwise false
 */
export function launchVehiclePayloadWeightValidityCheck(maxPayloadWeight: number): boolean {
  if (maxPayloadWeight < 100 || maxPayloadWeight > 1000) {
    return false;
  }
  return true;
}
