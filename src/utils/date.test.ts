import { describe, expect, it } from 'vitest';
import {
  getBusinessDate,
  getBusinessDayRange,
  getDayRange,
  parseDateKey,
  toDateKey,
} from './date';

describe('toDateKey', () => {
  it('formats a date as YYYY-MM-DD with leading zeros', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('parseDateKey', () => {
  it('turns a valid key back into that date', () => {
    const date = parseDateKey('2026-09-26');
    expect(date && toDateKey(date)).toBe('2026-09-26');
  });

  it.each(['', 'hello', '2026-9-26', '26-09-2026', '2026-02-30', '2026-13-01'])(
    'rejects "%s"',
    (value) => {
      expect(parseDateKey(value)).toBeNull();
    },
  );
});

describe('getBusinessDate', () => {
  it('uses the same day during normal hours', () => {
    expect(getBusinessDate(new Date(2026, 8, 24, 15, 0))).toBe('2026-09-24');
  });

  it('counts 01:59 as the previous business day', () => {
    expect(getBusinessDate(new Date(2026, 8, 25, 1, 59))).toBe('2026-09-24');
  });

  it('starts a new business day at exactly 02:00', () => {
    expect(getBusinessDate(new Date(2026, 8, 25, 2, 0))).toBe('2026-09-25');
  });

  it('goes back across a month boundary', () => {
    expect(getBusinessDate(new Date(2026, 9, 1, 0, 30))).toBe('2026-09-30');
  });

  it('goes back across a year boundary', () => {
    expect(getBusinessDate(new Date(2027, 0, 1, 1, 0))).toBe('2026-12-31');
  });

  it('does not change the date that was passed in', () => {
    const input = new Date(2026, 8, 25, 1, 0);
    getBusinessDate(input);
    expect(input.getDate()).toBe(25);
  });
});

describe('getDayRange', () => {
  it('goes from midnight to the next midnight', () => {
    expect(getDayRange('2026-09-26')).toEqual({
      start: new Date(2026, 8, 26).getTime(),
      end: new Date(2026, 8, 27).getTime(),
    });
  });

  it('crosses into the next month', () => {
    expect(getDayRange('2026-09-30').end).toBe(new Date(2026, 9, 1).getTime());
  });
});

describe('getBusinessDayRange', () => {
  it('goes from 02:00 to 02:00 the next day', () => {
    expect(getBusinessDayRange('2026-09-26')).toEqual({
      start: new Date(2026, 8, 26, 2).getTime(),
      end: new Date(2026, 8, 27, 2).getTime(),
    });
  });
});
