import { controlUserIdCheck } from '../../src/helperFunction/index';
import { testData } from './sampleTestData';


describe('controlUserId Validity Test: ', () => {

  test('Valid UserId: ', () => {
    expect(controlUserIdCheck(testData, 111)).toEqual({});
  });
  test('Invalid UserId: ', () => {
    expect(controlUserIdCheck(testData, 999)).toEqual({ error: expect.any(String), errorCategory: 'INVALID_CREDENTIALS' });
  });
});
