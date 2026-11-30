import { launchCalculationParameterInputValidity } from '../../src/helperFunctionNew';

describe('launchCalculationParameterInputValidity Test: ', () => {
  test('Valid launch calculation parameters: ', () => {
    expect(launchCalculationParameterInputValidity({
      targetDistance: 1000,
      thrustFuel: 500,
      fuelBurnRate: 20,
      activeGravityForce: 9.8
    })).toBe(true);
  });

  test('Invalid when one value is negative: ', () => {
    expect(launchCalculationParameterInputValidity({
      targetDistance: -1,
      thrustFuel: 500,
      fuelBurnRate: 20,
      activeGravityForce: 9.8
    })).toBe(false);
  });

  test('Invalid when fuelBurnRate is greater than thrustFuel: ', () => {
    expect(launchCalculationParameterInputValidity({
      targetDistance: 1000,
      thrustFuel: 20,
      fuelBurnRate: 50,
      activeGravityForce: 9.8
    })).toBe(false);
  });
});
