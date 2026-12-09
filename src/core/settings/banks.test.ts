import {banksWithPrefix} from './banks';

describe('banksWithPrefix', () => {
  it('matches bank names by prefix without case sensitivity', () => {
    expect(banksWithPrefix('equ')).toEqual(['Equity Bank Kenya']);
    expect(banksWithPrefix('KCB')).toEqual([
      'KCB Bank Kenya (Kenya Commercial Bank)',
    ]);
  });

  it('does not return substring or unknown matches', () => {
    expect(banksWithPrefix('Kenya')).toEqual([
      'Kenya Women Microfinance Bank (KWFT)',
    ]);
    expect(banksWithPrefix('Unknown Bank')).toEqual([]);
    expect(banksWithPrefix('')).toEqual([]);
  });
});
