import { describe, expect, it } from 'vitest';
import type { Station } from '../types/station';
import {
  getNextOrder,
  getOrderChanges,
  moveStation,
  sortByOrder,
} from './station';

function makeStation(id: string, order: number): Station {
  return { id, name: id, type: 'PS5', pricePerMinute: 5, order, session: null };
}

function ids(stations: Station[]): string[] {
  return stations.map((station) => station.id);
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

describe('moveStation', () => {
  const stations = [
    makeStation('a', 0),
    makeStation('b', 1),
    makeStation('c', 2),
    makeStation('d', 3),
  ];

  it('moves a station down to the place of the target', () => {
    expect(ids(moveStation(stations, 'a', 'c'))).toEqual(['b', 'c', 'a', 'd']);
  });

  it('moves a station up to the place of the target', () => {
    expect(ids(moveStation(stations, 'd', 'b'))).toEqual(['a', 'd', 'b', 'c']);
  });

  it('changes nothing when dropped on itself or on an unknown station', () => {
    expect(moveStation(stations, 'b', 'b')).toBe(stations);
    expect(moveStation(stations, 'x', 'b')).toBe(stations);
  });

  it('does not change the original array', () => {
    moveStation(stations, 'a', 'd');
    expect(ids(stations)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('getOrderChanges', () => {
  it('numbers the stations 0, 1, 2… and returns only the ones that changed', () => {
    const moved = moveStation(
      [makeStation('a', 0), makeStation('b', 1), makeStation('c', 2)],
      'c',
      'a',
    );

    expect(getOrderChanges(moved)).toEqual([
      { id: 'c', order: 0 },
      { id: 'a', order: 1 },
      { id: 'b', order: 2 },
    ]);
  });

  it('also repairs gaps and duplicates', () => {
    expect(
      getOrderChanges([
        makeStation('a', 0),
        makeStation('b', 0),
        makeStation('c', 7),
      ]),
    ).toEqual([
      { id: 'b', order: 1 },
      { id: 'c', order: 2 },
    ]);
  });

  it('returns nothing when the order is already right', () => {
    expect(getOrderChanges([makeStation('a', 0), makeStation('b', 1)])).toEqual(
      [],
    );
  });
});
