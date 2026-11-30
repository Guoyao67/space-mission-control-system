import { isValidName } from '../../src/helperFunction/nameValidator';

describe('test nameValidator', () => {
  test('valid name', () => {
    expect(isValidName('John')).toBe(true);
    expect(isValidName('Doe')).toBe(true);
  });

  test('invalid name', () => {
    expect(isValidName('')).toBe(false);
    expect(isValidName('John123')).toBe(false);
    expect(isValidName('Doe!')).toBe(false);
  });
});
