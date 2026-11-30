import { getData } from '../dataStore';
import HTTPError from 'http-errors';
import { calcDeploymentSpeed } from './calcSpeed';
import { getTime } from '../helperFunctionNew';

const EARTH_RADIUS = 6378000; // metres

/**
 * GET /v1/admin/payload/deployedList
 *
 * Returns all deployed payloads with their current relative positions:
 *   - orbitDistance  = targetDistance + EARTH_RADIUS
 *   - speed          = speed of launch vehicle at moment of deployment
 *   - timeOfDeployment = unix timestamp when COASTING→MISSION_COMPLETE transition happened
 *   - distanceTraveled = speed × (now - timeOfDeployment)
 *   - angleOfDeviation = (distanceTraveled / orbitDistance) mod 2π  (radians)
 */
export function getDeployedPayloadList(controlUserId: number) {
  const data = getData();

  // Collect all launches that have a deployed payload
  const deployedPayloads: object[] = [];

  for (const launch of data.launches) {
    const payload = data.payloads.find(p => p.payloadId === launch.payloadId);
    if (!payload || !payload.deployed) continue; // only count deployed

    const launchVehicle = data.launchVehicles.find(
      lv => lv.launchVehicleId === launch.assignedLaunchVehicleId
    );
    if (!launchVehicle) {
      throw HTTPError(400, 'Launch vehicle not found for launch: INVALID data');
    }

    const lcp = launch.launchCalculationParameters;

    // get total crew weight
    const crewWeight = launch.allocatedAstronauts.reduce((sum, id) => {
      const astronaut = data.astronauts.find(a => a.astronautId === id);
      return astronaut ? sum + astronaut.weight : sum;
    }, 0);

    // Speed at moment
    const speed = calcDeploymentSpeed(
      launchVehicle.thrustCapacity,
      lcp.activeGravityForce,
      launchVehicle.launchVehicleWeight,
      payload.weight,
      crewWeight,
      lcp.thrustFuel,
      lcp.fuelBurnRate
    );

    // get total orbit distance
    const orbitDistance = lcp.targetDistance + EARTH_RADIUS;

    // timeOfDeployment is stored on the payload
    // If not present -> timeLastEdited as a proxy
    const timeOfDeployment: number = payload.timeOfDeployment ?? launch.timeLastEdited; // should always be timeOfDeployment (though technically they are the same)

    // get time taken
    const now = getTime();
    const diff = Math.max(0, now - timeOfDeployment); // >= 0

    const distanceTraveled = speed * diff;

    // angle of deviation -> s/r
    const rawAngle = distanceTraveled / orbitDistance;
    const angleOfDeviation = rawAngle % (2 * Math.PI); // inside 2 Pi

    deployedPayloads.push({
      payloadId: payload.payloadId,
      description: payload.description,
      weight: payload.weight,
      speed,
      timeOfDeployment,
      relativePosition: {
        orbitDistance,
        angleOfDeviation,
      },
    });
  }

  return { deployedPayloads };
}
