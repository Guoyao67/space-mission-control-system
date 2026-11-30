/**
 * Calculates the speed of the launch vehicle at the moment of payload deployment.
 *
 * Physics model:
 *   totalWeight      = launchVehicleWeight + payloadWeight + crewWeight
 *   netForce         = thrustCapacity - (activeGravityForce * totalWeight)
 *   acceleration     = netForce / totalWeight
 *   burnTime         = thrustFuel / fuelBurnRate
 *   speedAtBurnout   = acceleration * burnTime v = a * t
 *
 * The vehicle then coasts at speedAtBurnout until it reaches targetDistance.
 * Therefore the deployment speed equals speedAtBurnout.
 */
export function calcDeploymentSpeed(
  thrustCapacity: number,
  activeGravityForce: number,
  launchVehicleWeight: number,
  payloadWeight: number,
  crewWeight: number,
  thrustFuel: number,
  fuelBurnRate: number
): number {
  const totalWeight = launchVehicleWeight + payloadWeight + crewWeight;
  const netForce = thrustCapacity - activeGravityForce * totalWeight;
  if (netForce <= 0 || fuelBurnRate <= 0) return 0;
  const acceleration = netForce / totalWeight;
  const burnTime = thrustFuel / fuelBurnRate;
  const speed = acceleration * burnTime;
  return speed;
}
