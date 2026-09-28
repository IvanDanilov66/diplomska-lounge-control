import { describe, expect, it } from 'vitest';
import {
  getCalendarDays,
  getMonthRange,
  parseMonthKey,
  toMonthKey,
} from './calendar';

describe('getCalendarDays', () => {
  it('adds one blank before a month that starts on Tuesday', () => {
    const days = getCalendarDays(2026, 8);
    expect(days.slice(0, 2)).toEqual([null, 1]);
    expect(days).toHaveLength(1 + 30);
  });

  it('adds no blanks before a month that starts on Monday', () => {
    expect(getCalendarDays(2026, 5)[0]).toBe(1);
  });

  it('adds six blanks before a month that starts on Sunday', () => {
    const days = getCalendarDays(2026, 1);
    expect(days.slice(0, 7)).toEqual([null, null, null, null, null, null, 1]);
  });

  it('knows February has 29 days in a leap year', () => {
    expect(getCalendarDays(2028, 1).at(-1)).toBe(29);
  });
});

describe('toMonthKey', () => {
  it('formats a date as YYYY-MM', () => {
    expect(toMonthKey(new Date(2026, 8, 26))).toBe('2026-09');
  });
});

describe('parseMonthKey', () => {
  it('turns a valid key into the first day of that month', () => {
    const month = parseMonthKey('2026-10');
    expect(month?.getFullYear()).toBe(2026);
    expect(month?.getMonth()).toBe(9);
    expect(month?.getDate()).toBe(1);
  });

  it.each([null, '', 'october', '2026-13', '2026-00', '2026-1'])(
    'rejects %s',
    (value) => {
      expect(parseMonthKey(value)).toBeNull();
    },
  );
});

describe('getMonthRange', () => {
  it('goes from the 1st of the month to the 1st of the next month', () => {
    expect(getMonthRange(2026, 11)).toEqual({
      start: new Date(2026, 11, 1).getTime(),
      end: new Date(2027, 0, 1).getTime(),
    });
  });
});
