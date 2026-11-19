import { describe, expect, it } from 'vitest';
import { hasReason, validateReason, validateSaleEdit } from './saleEdit';

describe('hasReason', () => {
  it('accepts a real reason', () => {
    expect(hasReason('Console froze')).toBe(true);
  });

  it('rejects an empty reason', () => {
    expect(hasReason('')).toBe(false);
  });

  it('does not count spaces as a reason', () => {
    expect(hasReason('   ')).toBe(false);
  });
});

describe('validateReason', () => {
  it('accepts an empty reason when it is optional', () => {
    expect(validateReason('', false)).toBeNull();
  });

  it('asks for a reason when it is required', () => {
    expect(validateReason('', true)).toContain('Please write a reason');
  });

  it('does not count spaces as a reason', () => {
    expect(validateReason('     ', true)).toContain('Please write a reason');
  });

  it('accepts a short real reason', () => {
    expect(validateReason('Regular customer', true)).toBeNull();
  });

  it('rejects a reason that is too long', () => {
    expect(validateReason('a'.repeat(301), false)).toContain('under 300');
  });
});

describe('validateSaleEdit', () => {
  const current = { amount: 150, durationMinutes: 30 };

  it('returns the new values when everything is valid', () => {
    expect(
      validateSaleEdit(current, '100', '20', 'Came 10 minutes late', true),
    ).toEqual({
      amount: 100,
      durationMinutes: 20,
    });
  });

  it('lets an admin change without a reason', () => {
    expect(validateSaleEdit(current, '100', '30', '', false)).toEqual({
      amount: 100,
      durationMinutes: 30,
    });
  });

  it('requires an employee to give a reason, also for a free item', () => {
    expect(validateSaleEdit(current, '0', '30', '', true)).toContain(
      'Please write a reason',
    );
  });

  it('refuses when nothing changed', () => {
    expect(validateSaleEdit(current, '150', '30', 'Just checking', true)).toBe(
      'Nothing was changed.',
    );
  });

  it.each([
    ['an empty price', '', '30'],
    ['a negative price', '-10', '30'],
    ['a price as text', 'abc', '30'],
  ])('rejects %s', (_, amountText, durationText) => {
    expect(
      validateSaleEdit(current, amountText, durationText, 'reason', true),
    ).toBe('Enter a price of 0 or more.');
  });

  it.each([
    ['an empty duration', ''],
    ['a decimal duration', '12.5'],
    ['a negative duration', '-5'],
  ])('rejects %s', (_, durationText) => {
    expect(
      validateSaleEdit(current, '100', durationText, 'reason', true),
    ).toContain('Duration must be');
  });
});
