import { getData } from '../dataStore';

/**
 * Generates a summary of all launches assigned to a specific launch vehicle.
 *
 * @param {number} launchVehicleId
 * @returns an array of objects containing formatted launch details and their current states
 */
export function genLVLaunchSummary(launchVehicleId: number) {
  const data = getData();
  return data.launches
    .filter((l) => l.assignedLaunchVehicleId === launchVehicleId)
    .map((l) => ({
      launch: `[${l.missionCopy.target}] ${l.missionCopy.name} - ${l.timeCreated}`,
      state: l.state,
    }));
}
