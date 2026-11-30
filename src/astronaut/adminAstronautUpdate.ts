/**
 * adminAstronautUpdate
 *
 * Update details for astronaut
 *
 * @param controlUserId -  id of the logged in control user
 * @param astronautId - astronaut id to update
 * @param newAstronautInfo - updated astronaut details
 *
 * 401 - invalid controlUserId
 * 400 - astronaut does not exist
 * 400 - astronaut not owned by the user
 * 400 - invalid update detail
 */
import { getData, setData } from '../dataStore';
import { AuthError } from '../type';
import { isValidName } from '../helperFunction';
import HTTPError from 'http-errors';
import { saveData } from '../dataPersistence';

const getUnixTime = () => Math.floor(Date.now() / 1000);

export function adminAstronautUpdate(
  controlUserId: number,
  astronautId: number,
  newAstronautInfo: {
    nameFirst?: string;
    nameLast?: string;
    rank?: string;
    age?: number;
    weight?: number;
    height?: number;
  }
): AuthError | Record<string, never> {
  const data = getData();

  const astronaut = data.astronauts.find(a => a.astronautId === astronautId);
  if (!astronaut) {
    throw HTTPError(400, 'Astronaut does not exist');
  }

  if (astronaut.controlUserId !== controlUserId) {
    throw HTTPError(403, 'Unauthorized access');
  }

  if (newAstronautInfo.nameFirst !== undefined) {
    if (!isValidName(newAstronautInfo.nameFirst as string) || (newAstronautInfo.nameFirst as string).length < 2 || (newAstronautInfo.nameFirst as string).length > 20) {
      throw HTTPError(400, 'Invalid First name');
    }
  }

  if (newAstronautInfo.nameLast !== undefined) {
    if (!isValidName(newAstronautInfo.nameLast as string) || (newAstronautInfo.nameLast as string).length < 2 || (newAstronautInfo.nameLast as string).length > 20) {
      throw HTTPError(400, 'Invalid Last name');
    }
  }

  if (newAstronautInfo.rank !== undefined) {
    if (!isValidName(newAstronautInfo.rank as string) || (newAstronautInfo.rank as string).length < 5 || (newAstronautInfo.rank as string).length > 50) {
      throw HTTPError(400, 'Invalid rank');
    }
  }

  if (newAstronautInfo.age !== undefined) {
    if ((newAstronautInfo.age as number) < 20 || (newAstronautInfo.age as number) > 60) {
      throw HTTPError(400, 'Age must be between 20 and 60');
    }
  }

  if (newAstronautInfo.weight !== undefined) {
    if ((newAstronautInfo.weight as number) > 100) {
      throw HTTPError(400, 'Weight must be 100kg or under');
    }
  }

  if (newAstronautInfo.height !== undefined) {
    if ((newAstronautInfo.height as number) < 150 || (newAstronautInfo.height as number) > 200) {
      throw HTTPError(400, 'Height must be between 150 and 200 cm');
    }
  }

  const duplicate = data.astronauts.find(
    a => a.astronautId !== astronautId &&
    a.nameFirst === newAstronautInfo.nameFirst &&
    a.nameLast === newAstronautInfo.nameLast &&
    a.controlUserId === controlUserId
  );
  if (duplicate) {
    throw HTTPError(400, 'An astronaut with this name already exists');
  }

  if (newAstronautInfo.nameFirst !== undefined) astronaut.nameFirst = newAstronautInfo.nameFirst;
  if (newAstronautInfo.nameLast !== undefined) astronaut.nameLast = newAstronautInfo.nameLast;
  if (newAstronautInfo.rank !== undefined) astronaut.rank = newAstronautInfo.rank;
  if (newAstronautInfo.age !== undefined) astronaut.age = newAstronautInfo.age;
  if (newAstronautInfo.weight !== undefined) astronaut.weight = newAstronautInfo.weight;
  if (newAstronautInfo.height !== undefined) astronaut.height = newAstronautInfo.height;
  astronaut.timeLastEdited = getUnixTime();

  setData(data);
  saveData();
  return {};
}
