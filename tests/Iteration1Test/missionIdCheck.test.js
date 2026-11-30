import { missionIdCheck } from '../helperFunction/index.js';
import { testData } from './testSampleData.js';

describe('missionId Validity Test: ', () => {
  test('Valid missionId: ', () => {
    expect(missionIdCheck(testData, 333, 123)).toEqual({});
  });
  test('Invalid missionId: ', () => {
    expect(missionIdCheck(testData, 111, 123)).toEqual({ error: expect.any(String), errorCategory: 'INACCESSIBLE_VALUE' });
  });
});
