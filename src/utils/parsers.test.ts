import { describe, expect, it } from 'vitest';
import {
  parseBirthday,
  parseBirthdayDrink,
  parseProduct,
  parseSale,
  parseStation,
} from './parsers';

describe('parseProduct', () => {
  it('reads a valid product', () => {
    expect(
      parseProduct('p1', { name: 'Coca-Cola', price: 100, stock: 24 }),
    ).toEqual({
      id: 'p1',
      name: 'Coca-Cola',
      price: 100,
      stock: 24,
    });
  });

  it('treats a missing stock as 0', () => {
    expect(parseProduct('p1', { name: 'Coca-Cola', price: 100 })?.stock).toBe(
      0,
    );
  });

  it.each([
    ['a missing name', { price: 100 }],
    ['an empty name', { name: '  ', price: 100 }],
    ['a price as text', { name: 'Cola', price: '100' }],
    ['a negative price', { name: 'Cola', price: -5 }],
  ])('rejects %s', (_, data) => {
    expect(parseProduct('p1', data)).toBeNull();
  });
});

describe('parseStation', () => {
  it('reads a valid station without a session', () => {
    expect(
      parseStation('s1', {
        name: 'PS5 #1',
        type: 'PS5',
        pricePerMinute: 5,
        order: 2,
      }),
    ).toEqual({
      id: 's1',
      name: 'PS5 #1',
      type: 'PS5',
      pricePerMinute: 5,
      order: 2,
      session: null,
    });
  });

  it('reads the running session of a station', () => {
    const session = {
      mode: 'countdown',
      startedAt: 1000,
      plannedMinutes: 30,
      runningSince: 1000,
      elapsedMs: 0,
      tabId: null,
      logCount: 0,
      paid: false,
    };

    expect(
      parseStation('s1', {
        name: 'PS5 #1',
        type: 'PS5',
        pricePerMinute: 5,
        order: 2,
        session,
      })?.session,
    ).toEqual(session);
  });

  it('uses order 0 when the order is missing', () => {
    expect(
      parseStation('s1', { name: 'VR 1', type: 'VR', pricePerMinute: 10 })
        ?.order,
    ).toBe(0);
  });

  it.each([
    ['an unknown type', { name: 'Xbox', type: 'XBOX', pricePerMinute: 5 }],
    ['a missing price', { name: 'PS5 #1', type: 'PS5' }],
    ['a missing name', { type: 'PS5', pricePerMinute: 5 }],
  ])('rejects %s', (_, data) => {
    expect(parseStation('s1', data)).toBeNull();
  });
});

describe('parseSale', () => {
  const valid = {
    businessDate: '2026-09-28',
    label: 'Coca-Cola',
    category: 'products',
    source: 'direct',
    amount: 100,
    durationMinutes: 0,
    startedAt: 1000,
    endedAt: 1000,
    stationId: null,
    productId: 'p1',
    customerName: null,
    createdBy: 'u1',
  };

  it('reads a valid sale and leaves out fields the app does not use', () => {
    expect(parseSale('x1', valid)).toEqual({
      id: 'x1',
      businessDate: '2026-09-28',
      label: 'Coca-Cola',
      category: 'products',
      source: 'direct',
      amount: 100,
      durationMinutes: 0,
      startedAt: 1000,
      endedAt: 1000,
      stationId: null,
      productId: 'p1',
      customerName: null,
    });
  });

  it('treats a missing productId as null', () => {
    expect(
      parseSale('x1', { ...valid, productId: undefined })?.productId,
    ).toBeNull();
  });

  it.each([
    ['an unknown category', { ...valid, category: 'food' }],
    ['an unknown source', { ...valid, source: 'magic' }],
    ['a missing amount', { ...valid, amount: undefined }],
    ['an empty label', { ...valid, label: '' }],
  ])('rejects %s', (_, data) => {
    expect(parseSale('x1', data)).toBeNull();
  });
});

describe('parseBirthday', () => {
  const valid = {
    startsAt: 1000,
    parentName: 'Elena',
    phone: '070 123 456',
    childName: 'Mila',
    childAge: 7,
    childCount: 18,
    present3d: 'Unicorn',
    description: '',
    priceOverride: 7000,
    createdBy: 'u1',
  };

  it('reads a valid booking', () => {
    expect(parseBirthday('b1', valid)).toEqual({ id: 'b1', ...valid });
  });

  it('treats missing optional texts as empty', () => {
    const birthday = parseBirthday('b1', {
      startsAt: 1000,
      parentName: 'Elena',
      childName: 'Mila',
      childAge: 7,
      childCount: 18,
    });
    expect(birthday?.phone).toBe('');
    expect(birthday?.description).toBe('');
    expect(birthday?.priceOverride).toBeNull();
  });

  it.each([
    ['an old date + time booking', { ...valid, startsAt: undefined }],
    ['an empty child name', { ...valid, childName: '' }],
    ['a half child count', { ...valid, childCount: 2.5 }],
    ['an age as text', { ...valid, childAge: '7' }],
  ])('rejects %s', (_, data) => {
    expect(parseBirthday('b1', data)).toBeNull();
  });
});

describe('parseBirthdayDrink', () => {
  const valid = {
    productId: 'p1',
    label: 'Coca-Cola',
    price: 100,
    createdBy: 'u1',
    at: { toMillis: () => 5000 },
  };

  it('reads a free drink and turns the Firestore time into milliseconds', () => {
    expect(parseBirthdayDrink('d1', valid)).toEqual({
      id: 'd1',
      productId: 'p1',
      label: 'Coca-Cola',
      price: 100,
      createdBy: 'u1',
      at: 5000,
    });
  });

  it.each([
    ['a missing product', { ...valid, productId: undefined }],
    ['a price as text', { ...valid, price: '100' }],
    ['a missing time', { ...valid, at: null }],
  ])('rejects %s', (_, data) => {
    expect(parseBirthdayDrink('d1', data)).toBeNull();
  });
});
