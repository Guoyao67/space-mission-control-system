
import { LaunchCalcParameters } from '../type';

/**
 * Validates that launch calculation parameters are non-negative and have a consistent fuel burn rate.
 *
 * @param {LaunchCalcParameters} launchParams
 * @returns true if all input parameters are valid, otherwise false
 */
export function launchCalculationParameterInputValidity(launchParams: LaunchCalcParameters): boolean {
  if (
    launchParams.targetDistance < 0 ||
    launchParams.thrustFuel < 0 ||
    launchParams.fuelBurnRate < 0 ||
    launchParams.activeGravityForce < 0
  ) {
    return false;
  }

  if (launchParams.fuelBurnRate > launchParams.thrustFuel) {
    return false;
  }

  return true;
}
