import { missionNameValidity } from '../../src/helperFunction/index';
import { testData } from './sampleTestData';

const data = testData;

describe('missionNameValidity test:', () => {
  test('Valid name alphabetic: ', () => {
    expect(missionNameValidity('abc', data, 111)).toEqual({});
  });
  test('Valid name numbers: ', () => {
    expect(missionNameValidity('123', data, 111)).toEqual({});
  });
  test('Valid name spaces: ', () => {
    expect(missionNameValidity('   ', data, 111)).toEqual({});
  });
  test('Valid name all: ', () => {
    expect(missionNameValidity('abcABhi 879', data, 111)).toEqual({});
  });
  test('Invalid Name too long', () => {
    let name = '';
    for (let i = 0; i < 30; i++) { name += 'hi'; }
    expect(missionNameValidity(name, data, 111)).toEqual({ error: 'Name too long or too short.', errorCategory: 'BAD_INPUT' });
  });
  test('Invalid Name too short', () => {
    expect(missionNameValidity('a', data, 111)).toEqual({ error: 'Name too long or too short.', errorCategory: 'BAD_INPUT' });
  });
  test('Invalid Name empty', () => {
    expect(missionNameValidity('', data, 111)).toEqual({ error: 'Empty name.', errorCategory: 'BAD_INPUT' });
  });
  test('Invalid Name illegal character', () => {
    expect(missionNameValidity('ajd***(&', data, 111)).toEqual({ error: 'Invalid characters.', errorCategory: 'BAD_INPUT' });
  });
  test('Invalid Name existed', () => {
    expect(missionNameValidity('Mercury', data, 111)).toEqual({ error: 'Name existed under same userId.', errorCategory: 'BAD_INPUT' });
  });
});
