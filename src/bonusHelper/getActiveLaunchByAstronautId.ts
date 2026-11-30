import HTTPError from 'http-errors';
import { getData } from '../dataStore';
import { Launch, missionLaunchState } from '../type';

export function getActiveLaunchByAstronautId(astronautId: number): Launch {
  const data = getData();

  const astronaut = data.astronauts.find((singleAstronaut) => singleAstronaut.astronautId === astronautId);

  if (!astronaut) {
    throw HTTPError(400, 'astronautId is invalid');
  }

  const activeLaunch = data.launches.find(
    (singleLaunch) =>
      singleLaunch.state !== missionLaunchState.ON_EARTH &&
      singleLaunch.allocatedAstronauts.includes(astronautId)
  );

  if (!activeLaunch) {
    throw HTTPError(400, 'Astronaut is not currently in an active launch');
  }

  return activeLaunch;
}
