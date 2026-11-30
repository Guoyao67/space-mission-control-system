import { controlUserIdCheck } from '../helperFunction/index.js';
import { testData } from './testSampleData.js';

let data;

describe('controlUserId Validity Test: ', () => {
  beforeEach(() => {
    data = structuredClone(testData);
  });

  test('Valid UserId: ', () => {
    expect(controlUserIdCheck(data, 111)).toEqual({});
  });
  test('Invalid UserId: ', () => {
    expect(controlUserIdCheck(data, 999)).toEqual({ error: expect.any(String), errorCategory: 'INVALID_CREDENTIALS' });
  });
});
