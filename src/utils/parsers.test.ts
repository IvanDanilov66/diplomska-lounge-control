import { describe, expect, it } from 'vitest';
import { parseProduct, parseStation } from './parsers';

describe('parseProduct', () => {
  it('reads a valid product', () => {
    expect(parseProduct('p1', { name: 'Coca-Cola', price: 100 })).toEqual({
      id: 'p1',
      name: 'Coca-Cola',
      price: 100,
    });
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
  it('reads a valid station', () => {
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
    });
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
