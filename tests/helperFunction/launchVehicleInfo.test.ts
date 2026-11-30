import { setData } from '../../src/dataStore';
import { launchVehicleInfo } from '../../src/launchVehicle';
import { clear } from '../../src/other';
import { testData } from './helperSampleTestData';
import { missionLaunchState } from '../../src/type';

describe('launchVehicleInfo', () => {
  beforeEach(() => {
    clear();
    setData(testData);
  });

  describe('success cases', () => {
    test('returns correct launch vehicle info', () => {
      const res = launchVehicleInfo(1);

      expect(res).toStrictEqual({
        launchVehicleId: 1,
        name: 'Saturn V',
        timeAdded: 1,
        timeLastEdited: 1,
        maxCrewWeight: 500,
        maxPayloadWeight: 700,
        launchVehicleWeight: 4000,
        thrustCapacity: 1000000,
        startingManeuveringFuel: 10,
        retired: false,
        launches: [
          {
            launch: '[Earth] Mercury - 1',
            state: 'READY_TO_LAUNCH'
          },
        ],
      });
    });
  });

  describe('error cases', () => {
    test('invalid launchVehicleId throws error', () => {
      expect(() => launchVehicleInfo(999)).toThrow();
    });

    test('negative launchVehicleId throws error', () => {
      expect(() => launchVehicleInfo(-1)).toThrow();
    });
  });
});
