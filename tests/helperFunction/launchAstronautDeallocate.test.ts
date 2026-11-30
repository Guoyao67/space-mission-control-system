import { clearRequest } from '../httpNew/requestHelpers';
import { getData, setData } from '../../src/dataStore';
import { launchAstronautDeallocate } from '../../src/launch';
import { testData } from './helperSampleTestData';
import { missionLaunchState } from '../../src/type';

describe('launchAstronautDeallocate', () => {
  let controlUserSessionId: string;
  let missionId: number;
  let launchId: number;
  let astronautId: number;

  beforeEach(() => {
    clearRequest();
    setData(testData);

    controlUserSessionId = 'jjksshdbsnsgtdx';

    missionId = testData.missions[0].missionId;
    launchId = testData.launches[0].launchId;
    astronautId = testData.launches[0].allocatedAstronauts[0];
  });

  describe('success cases', () => {
    test('successfully deallocates astronaut from launch', () => {
      const result = launchAstronautDeallocate(
        controlUserSessionId,
        missionId,
        launchId,
        astronautId
      );

      expect(result).toStrictEqual({});

      const data = getData();
      const launch = data.launches.find(l => l.launchId === launchId);

      expect(launch).toBeDefined();

      const stillExists = launch.allocatedAstronauts.includes(astronautId);

      expect(stillExists).toBe(false);
    });
  });

  describe('error cases', () => {
    test('mission does not exist', () => {
      expect(() =>
        launchAstronautDeallocate(
          controlUserSessionId,
          999999,
          launchId,
          astronautId
        )
      ).toThrow('Mission does not exist');
    });

    test('not owner of mission', () => {
      const otherUserSession = 'hjdudcdikdxkjhb';

      expect(() =>
        launchAstronautDeallocate(
          otherUserSession,
          missionId,
          launchId,
          astronautId
        )
      ).toThrow('Not owner of the mission');
    });

    test('launch does not exist', () => {
      expect(() =>
        launchAstronautDeallocate(
          controlUserSessionId,
          missionId,
          999999,
          astronautId
        )
      ).toThrow('Launch does not exist');
    });

    test('astronaut not allocated to launch', () => {
      const fakeAstronautId = 99999;

      expect(() =>
        launchAstronautDeallocate(
          controlUserSessionId,
          missionId,
          launchId,
          fakeAstronautId
        )
      ).toThrow('Astronaut is not allocated to this launch');
    });

    test('launch is in progress', () => {
      const data = getData();
      const launch = data.launches.find(l => l.launchId === launchId);

      expect(launch).toBeDefined();

      launch.allocatedAstronauts = [astronautId];

      launch.state = missionLaunchState.LAUNCHING;

      expect(() =>
        launchAstronautDeallocate(
          controlUserSessionId,
          missionId,
          launchId,
          astronautId
        )
      ).toThrow('Launch is in progress');
    });
  });
});