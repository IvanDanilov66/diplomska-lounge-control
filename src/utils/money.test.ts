import { describe, expect, it } from 'vitest';
import { formatAmount } from './money';

describe('formatAmount', () => {
  it('shows whole numbers without decimals', () => {
    expect(formatAmount(150)).toBe('150');
  });

  it('shows two decimals when the amount is not whole', () => {
    expect(formatAmount(2.5)).toBe('2.50');
  });

  it('shows zero as 0', () => {
    expect(formatAmount(0)).toBe('0');
  });
});
