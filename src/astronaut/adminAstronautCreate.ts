/**
 * Create a new astronaut
 *
 * @param {number} controlUserId - Unique ID of the controlUser creating astronaut
 * @param {string} nameFirst - The astronaut's first name
 * @param {string} nameLast - The astronaut's Last name
 * @param {string} rank - The rank of the astronaut
 * @param {number} age - The astronaut's age
 * @param {number} weight - The astronaut's weight (kg)
 * @param {number} height - The astronaut's height (cm)
 *
 * @returns { astronautId: number } on successful creation
 * @returns { error: string, errorCategory: number } if controlUserId is invalid or any input fails validation
 */
import { getData, setData } from '../dataStore';
import { Astronaut, AuthError, astronautCreateReturn } from '../type';
import { isValidName } from '../helperFunction';
import HTTPError from 'http-errors';
import { saveData } from '../dataPersistence';

export function adminAstronautCreate(
  controlUserId: number,
  nameFirst: string,
  nameLast: string,
  rank: string,
  age: number,
  weight: number,
  height: number
): AuthError | astronautCreateReturn {
  const data = getData();

  const controlUser = data.controlUsers.find(
    user => user.controlUserId === controlUserId
  );

  if (!controlUser) {
    throw HTTPError(401, 'Invalid controlUserId');
  }

  if (!isValidName(nameFirst)) {
    throw HTTPError(400, 'Invalid First name');
  }

  if (!isValidName(nameLast)) {
    throw HTTPError(400, 'Invalid Last name');
  }

  if (rank.length < 5) {
    throw HTTPError(400, 'rank too short');
  }

  if (rank.length > 50) {
    throw HTTPError(400, 'rank too long');
  }

  if (/[^a-zA-Z \-()']/.test(rank)) {
    throw HTTPError(400, 'rank contains invalid character');
  }

  if (age < 20) {
    throw HTTPError(400, 'age too low');
  }

  if (age > 60) {
    throw HTTPError(400, 'age too high');
  }

  if (weight > 100) {
    throw HTTPError(400, 'weight too high');
  }

  if (height < 150) {
    throw HTTPError(400, 'height too low');
  }

  if (height > 200) {
    throw HTTPError(400, 'height too high');
  }

  const duplicate = data.astronauts.find(
    astro => astro.nameFirst === nameFirst && astro.nameLast === nameLast
  );

  if (duplicate) {
    throw HTTPError(400, 'Astronaut with same name already exists');
  }

  const astronautId = data.astronauts.length + 1;

  const now = Math.floor(Date.now() / 1000);

  const newAstronaut: Astronaut = {
    astronautId,
    controlUserId,
    nameFirst,
    nameLast,
    rank,
    age,
    weight,
    height,
    timeCreated: now,
    timeLastEdited: now,
    assignedMissionId: null
  };

  data.astronauts.push(newAstronaut);
  setData(data);
  saveData();
  return { astronautId };
}
