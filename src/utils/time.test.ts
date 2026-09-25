import { describe, expect, it } from 'vitest';
import { formatClockTime, formatTimer, parseTimeInput } from './time';

describe('formatTimer', () => {
  it('shows minutes and seconds under an hour', () => {
    expect(formatTimer(125)).toBe('02:05');
  });

  it('shows zero as 00:00', () => {
    expect(formatTimer(0)).toBe('00:00');
  });

  it('adds hours when the time is one hour or more', () => {
    expect(formatTimer(3725)).toBe('1:02:05');
  });
});

describe('formatClockTime', () => {
  it('shows the time of day as HH:MM with leading zeros', () => {
    expect(formatClockTime(new Date(2026, 8, 25, 9, 5).getTime())).toBe(
      '09:05',
    );
  });

  it('uses the 24-hour clock', () => {
    expect(formatClockTime(new Date(2026, 8, 25, 18, 40).getTime())).toBe(
      '18:40',
    );
  });
});

describe('parseTimeInput', () => {
  it.each([
    ['9', '09:00'],
    ['14', '14:00'],
    ['930', '09:30'],
    ['1430', '14:30'],
    ['9:05', '09:05'],
    [' 14:30 ', '14:30'],
  ])('turns "%s" into %s', (input, expected) => {
    expect(parseTimeInput(input)).toBe(expected);
  });

  it.each(['', 'abc', '24', '1260', '12:60', '12:5'])(
    'rejects "%s"',
    (input) => {
      expect(parseTimeInput(input)).toBeNull();
    },
  );
});
