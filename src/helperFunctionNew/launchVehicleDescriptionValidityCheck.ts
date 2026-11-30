/**
 * Validates the length and character set of a launch vehicle description.
 *
 * @param {string} description
 * @returns true if the description is 2-50 characters long and contains only valid characters, otherwise false
 */
export function launchVehicleDescriptionValidityCheck(description: string): boolean {
  if (description.length < 2 || description.length > 50) {
    return false;
  }

  if (!/^[A-Za-z '-]+$/.test(description)) {
    return false;
  }

  return true;
}
