import { controlUserIdGen } from '../helperFunction/controlUserIdGen.js';
import { data } from '../dataStore.js';
import { testData } from './testSampleData.js';

test('first control user gets ID 1 if no users exist', () => {
  const newId = controlUserIdGen();
  expect(newId).toBe(1);
});

test('ID increments from last user', () => {
  data.controlUsers = [
    { controlUserId: 1 },
    { controlUserId: 2 },
    { controlUserId: 3 },
  ];

  const newId = controlUserIdGen();
  expect(newId).toBe(4);
});
