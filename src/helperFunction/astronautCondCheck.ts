/**
 * Check whether astronaut conditions are valid
 *
 * @param {number} age
 * @param {number} weight
 * @param {number} height
 * @returns error object if any astronaut condition is invalid, otherwise an empty object
 */
import type { AuthError } from '../type';
import HTTPError from 'http-errors';

export function astronautCondCheck(
  age: number,
  weight: number,
  height: number
): AuthError | Record<string, never> {
  if (age < 20 || age > 60) {
    throw HTTPError(400, 'Age is invalid');
  }
  if (weight > 100) {
    throw HTTPError(400, 'Weight is invalid');
  }
  if (height < 150 || height > 200) {
    throw HTTPError(400, 'Height is invalid');
  }
  return {};
}
