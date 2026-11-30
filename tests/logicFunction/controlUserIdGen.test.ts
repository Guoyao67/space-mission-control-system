import { controlUserIdGen } from '../../src/helperFunction/controlUserIdGen';
import { adminAuthRegister } from '../../src/auth';

test('first control user gets ID 1 if no users exist', () => {
  const newId = controlUserIdGen();
  expect(newId).toBe(1);
});

test('ID increments from last user', () => {

  adminAuthRegister('abc@gmail.com', 'password456', 'Paul', 'Yu');
  adminAuthRegister('udk@gmail.com', 'password123', 'Taylor', 'Swift');
  adminAuthRegister('scs@gmail.com', 'password789', 'Hello', 'World');


  const newId = controlUserIdGen();
  expect(newId).toBe(4);
});
