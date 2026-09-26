import { describe, expect, it } from 'vitest';
import type { Sale } from '../types/sale';
import { getSalesForDate, sumAmounts, sumByCategory } from './revenue';

function makeSale(overrides: Partial<Sale>): Sale {
  return {
    id: 'x',
    businessDate: '2026-09-25',
    label: 'Item',
    category: 'other',
    source: 'manual',
    amount: 100,
    durationMinutes: 0,
    startedAt: 0,
    endedAt: 0,
    stationId: null,
    customerName: null,
    ...overrides,
  };
}

describe('getSalesForDate', () => {
  it('keeps only the sales of the chosen business date', () => {
    const sales = [
      makeSale({ id: 'a', businessDate: '2026-09-25' }),
      makeSale({ id: 'b', businessDate: '2026-09-24' }),
      makeSale({ id: 'c', businessDate: '2026-09-25' }),
    ];
    expect(getSalesForDate(sales, '2026-09-25').map((sale) => sale.id)).toEqual(
      ['a', 'c'],
    );
  });
});

describe('sumAmounts', () => {
  it('is 0 when there are no sales', () => {
    expect(sumAmounts([])).toBe(0);
  });

  it('adds up all amounts', () => {
    expect(
      sumAmounts([makeSale({ amount: 300 }), makeSale({ amount: 150 })]),
    ).toBe(450);
  });
});

describe('sumByCategory', () => {
  it('adds each sale to its own category', () => {
    const totals = sumByCategory([
      makeSale({ category: 'PS5', amount: 300 }),
      makeSale({ category: 'PS5', amount: 150 }),
      makeSale({ category: 'VR', amount: 200 }),
      makeSale({ category: 'products', amount: 100 }),
    ]);
    expect(totals).toEqual({
      PS5: 450,
      VR: 200,
      PC: 0,
      products: 100,
      birthday: 0,
      other: 0,
    });
  });
});
