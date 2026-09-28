import { describe, expect, it } from 'vitest';
import type { Station } from '../types/station';
import { getBusinessDate } from './date';
import { createDirectSale, createManualSale, getSaleTimestamp } from './sales';

const station: Station = {
  id: 's1',
  name: 'PS5 #1',
  type: 'PS5',
  pricePerMinute: 5,
  order: 0,
  session: null,
};

describe('getSaleTimestamp', () => {
  const now = new Date(2026, 8, 28, 20, 15);

  it('uses the current moment for today when no time is given', () => {
    expect(getSaleTimestamp('2026-09-28', '', now)).toBe(now.getTime());
  });

  it('uses noon for another day when no time is given', () => {
    expect(getSaleTimestamp('2026-09-20', '', now)).toBe(
      new Date(2026, 8, 20, 12, 0).getTime(),
    );
  });

  it('uses the given time on that day', () => {
    expect(getSaleTimestamp('2026-09-20', '18:30', now)).toBe(
      new Date(2026, 8, 20, 18, 30).getTime(),
    );
  });

  it('puts a time after midnight on the next calendar day', () => {
    expect(getSaleTimestamp('2026-09-20', '01:15', now)).toBe(
      new Date(2026, 8, 21, 1, 15).getTime(),
    );
  });

  it.each(['00:00', '01:59', '02:00', '12:00', '23:59'])(
    'always stays in the chosen business day at %s',
    (time) => {
      expect(
        getBusinessDate(new Date(getSaleTimestamp('2026-09-20', time, now))),
      ).toBe('2026-09-20');
    },
  );
});

describe('createDirectSale', () => {
  it('sells a product at its price and remembers which product it was', () => {
    const at = new Date(2026, 8, 28, 20, 15).getTime();
    expect(
      createDirectSale(
        { id: 'p1', name: 'Coca-Cola', price: 100, stock: 5 },
        at,
      ),
    ).toEqual({
      businessDate: '2026-09-28',
      label: 'Coca-Cola',
      category: 'products',
      source: 'direct',
      amount: 100,
      durationMinutes: 0,
      startedAt: at,
      endedAt: at,
      stationId: null,
      productId: 'p1',
      customerName: null,
    });
  });
});

describe('createManualSale', () => {
  const at = new Date(2026, 8, 28, 18, 0).getTime();

  it('uses the station for name and category', () => {
    const sale = createManualSale({
      station,
      itemName: '',
      minutes: 30,
      amount: 150,
      at,
    });

    expect(sale.label).toBe('PS5 #1 - 30m');
    expect(sale.category).toBe('PS5');
    expect(sale.stationId).toBe('s1');
    expect(sale.productId).toBeNull();
    expect(sale.endedAt - sale.startedAt).toBe(30 * 60 * 1000);
  });

  it('uses the item name and "other" for a custom item', () => {
    const sale = createManualSale({
      station: null,
      itemName: 'Snacks for group',
      minutes: 0,
      amount: 500,
      at,
    });

    expect(sale.label).toBe('Snacks for group');
    expect(sale.category).toBe('other');
    expect(sale.stationId).toBeNull();
  });
});
