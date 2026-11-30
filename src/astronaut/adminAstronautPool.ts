import { getData } from '../dataStore';

/**
 * Retrieves all astronauts belonging to the logged-in control user.
 *
 * @param controlUserId - ID of the logged-in control user
 * @returns { astronauts } list of astronauts with designation and assignment status
 */
export function adminAstronautPool(controlUserId: number): { astronauts: { astronautId: number; designation: string; assigned: boolean }[] } {
  const { astronauts } = getData();

  return {
    astronauts: astronauts.filter(a => a.controlUserId === controlUserId).map(a => ({
      astronautId: a.astronautId,
      designation: `${a.rank} ${a.nameFirst} ${a.nameLast}`,
      assigned: a.assignedMissionId !== null
    }))
  };
}
