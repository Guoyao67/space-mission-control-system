/**
 * Validates the length and character set of a launch vehicle name.
 *
 * @param {string} name
 * @returns true if the name is 2-20 characters long and contains only valid characters, otherwise false
 */
export function launchVehicleNameValidityCheck(name: string): boolean {
  if (name.length < 2 || name.length > 20) {
    return false;
  }

  if (!/^[A-Za-z '-]+$/.test(name)) {
    return false;
  }

  return true;
}
