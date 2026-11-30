import { missionDescriptionValidity } from '../../src/helperFunction/index';

describe('missionDescriptionValidity test:', () => {
  test('Valid description: ', () => {
    expect(missionDescriptionValidity('This is a valid sample for a description')).toEqual({});
  });
  test('Valid description: empty', () => {
    expect(missionDescriptionValidity('')).toEqual({});
  });
  test('Invalid description too long: ', () => {
    let name = '';
    for (let i = 0; i < 200; i++) { name += 'abc'; }
    expect(missionDescriptionValidity(name)).toEqual({ error: 'Description too long', errorCategory: 'BAD_INPUT' });
  });
});
