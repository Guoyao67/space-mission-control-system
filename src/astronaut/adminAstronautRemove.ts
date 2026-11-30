/**
 * adminAstronautRemove
 *
 * Removes an astronaut owned by the control user
 *
 * @param controlUserId -  id of logged in control user
 * @param astronautId - astronaut id to remove
 *
 * 401 - invalid controlUserId
 * 400 - astronaut does not exist
 * 400 - astronaut not owned by the user
 * 400 - astronaut is assigned to a mission
 */
import { getData, setData } from '../dataStore';
import HTTPError from 'http-errors';

export function adminAstronautRemove(controlUserId: number, astronautId: number) {
  const data = getData();
  const index = data.astronauts.findIndex(a => a.astronautId === astronautId);
  if (index === -1) {
    throw HTTPError(400, 'Astronaut does not exist');
  }
  const astronaut = data.astronauts[index];
  if (astronaut.controlUserId !== controlUserId) {
    throw HTTPError(403, 'Unauthorized access');
  }
  if (astronaut.assignedMissionId != null) {
    throw HTTPError(400, 'Astronaut is assigned to a mission');
  }
  data.astronauts.splice(index, 1);
  setData(data);
  return {};
}
