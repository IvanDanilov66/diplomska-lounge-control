import { describe, expect, it } from 'vitest';
import { calculateTimePrice, roundUpToTen } from './pricing';

describe('roundUpToTen', () => {
  it.each([
    [0, 0],
    [13.33, 20],
    [20, 20],
    [21, 30],
    [99.99, 100],
    [100, 100],
  ])('rounds %s up to %s', (amount, expected) => {
    expect(roundUpToTen(amount)).toBe(expected);
  });

  it('is not fooled by floating-point errors', () => {
    expect(2.2 * 50).not.toBe(110);
    expect(roundUpToTen(2.2 * 50)).toBe(110);
  });
});

describe('calculateTimePrice', () => {
  it('charges VR at 3.333 MKD/min for 4 minutes as 20 MKD', () => {
    expect(calculateTimePrice(4, 3.333)).toBe(20);
  });

  it('keeps an exact price that is already a multiple of 10', () => {
    expect(calculateTimePrice(30, 5)).toBe(150);
  });

  it('is free for 0 minutes', () => {
    expect(calculateTimePrice(0, 5)).toBe(0);
  });
});
