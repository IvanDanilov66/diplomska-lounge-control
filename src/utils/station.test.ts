import { describe, expect, it } from 'vitest';
import type { Station } from '../types/station';
import { getNextOrder, sortByOrder } from './station';

function makeStation(id: string, order: number): Station {
  return { id, name: id, type: 'PS5', pricePerMinute: 5, order, session: null };
}

describe('sortByOrder', () => {
  it('puts stations in ascending order', () => {
    const stations = [
      makeStation('c', 2),
      makeStation('a', 0),
      makeStation('b', 1),
    ];
    expect(sortByOrder(stations).map((station) => station.id)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('does not change the original array', () => {
    const stations = [makeStation('b', 1), makeStation('a', 0)];
    sortByOrder(stations);
    expect(stations.map((station) => station.id)).toEqual(['b', 'a']);
  });
});

describe('getNextOrder', () => {
  it('starts at 0 when there are no stations', () => {
    expect(getNextOrder([])).toBe(0);
  });

  it('goes after the highest order, even with gaps', () => {
    expect(
      getNextOrder([
        makeStation('a', 0),
        makeStation('b', 5),
        makeStation('c', 2),
      ]),
    ).toBe(6);
  });
});
