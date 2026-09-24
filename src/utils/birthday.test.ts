import { describe, expect, it } from 'vitest';
import { calculateBirthdayPrice } from './birthday';

describe('calculateBirthdayPrice', () => {
  it('charges the base price for up to 25 children', () => {
    expect(calculateBirthdayPrice(10)).toBe(8500);
    expect(calculateBirthdayPrice(25)).toBe(8500);
  });

  it('adds 350 for each child over 25', () => {
    expect(calculateBirthdayPrice(26)).toBe(8850);
    expect(calculateBirthdayPrice(30)).toBe(10250);
  });

  it('never goes below the base price', () => {
    expect(calculateBirthdayPrice(0)).toBe(8500);
  });
});
