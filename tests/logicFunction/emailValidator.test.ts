import { isValidEmail } from '../../src/helperFunction/emailValidator';

describe('test emailValidator', () => {
  test('valid email', () => {
    expect(isValidEmail('test@example.com')).toBe(true);
    expect(isValidEmail('z5436929@unsw.edu.au')).toBe(true);
  });

  test('invalid email', () => {
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail('another.invalid.email@')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});
