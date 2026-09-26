import { describe, expect, it } from 'vitest';
import type { Birthday } from '../types/birthday';
import {
  birthdayToSale,
  calculateBirthdayPrice,
  getBirthdaySales,
  getBirthdaysForDate,
  getBirthdayStart,
} from './birthday';

function makeBirthday(overrides: Partial<Birthday>): Birthday {
  return {
    id: 'b1',
    date: '2026-09-26',
    time: '12:00',
    parentName: 'Elena',
    phone: '',
    childName: 'Mila',
    childAge: 7,
    childCount: 20,
    present3d: '',
    description: '',
    ...overrides,
  };
}

describe('calculateBirthdayPrice', () => {
  it('charges the base price for up to 25 children', () => {
    expect(calculateBirthdayPrice(10)).toBe(8500);
    expect(calculateBirthdayPrice(25)).toBe(8500);
  });

  it('adds 350 for each child over 25', () => {
    expect(calculateBirthdayPrice(26)).toBe(8850);
    expect(calculateBirthdayPrice(30)).toBe(10250);
  });

  it('never goes below the base price', () => {
    expect(calculateBirthdayPrice(0)).toBe(8500);
  });
});

describe('getBirthdaysForDate', () => {
  it('keeps only that date, sorted by time', () => {
    const birthdays = [
      makeBirthday({ id: 'late', time: '16:00' }),
      makeBirthday({ id: 'other-day', date: '2026-09-27' }),
      makeBirthday({ id: 'early', time: '09:30' }),
    ];
    expect(
      getBirthdaysForDate(birthdays, '2026-09-26').map((b) => b.id),
    ).toEqual(['early', 'late']);
  });
});

describe('getBirthdayStart', () => {
  it('combines the date and time into one timestamp', () => {
    expect(getBirthdayStart(makeBirthday({ time: '14:30' }))).toBe(
      new Date(2026, 8, 26, 14, 30).getTime(),
    );
  });
});

describe('birthdayToSale', () => {
  it('turns a booking into a two-hour birthday sale', () => {
    const sale = birthdayToSale(makeBirthday({ childCount: 30 }));

    expect(sale.id).toBe('birthday_b1');
    expect(sale.label).toBe('Mila : Birthday');
    expect(sale.category).toBe('birthday');
    expect(sale.amount).toBe(10250);
    expect(sale.endedAt - sale.startedAt).toBe(2 * 60 * 60 * 1000);
  });
});

describe('getBirthdaySales', () => {
  const noon = new Date(2026, 8, 26, 12, 0).getTime();

  it('includes a party that has already started', () => {
    expect(
      getBirthdaySales([makeBirthday({ time: '11:00' })], '2026-09-26', noon),
    ).toHaveLength(1);
  });

  it('includes a party starting exactly now', () => {
    expect(
      getBirthdaySales([makeBirthday({ time: '12:00' })], '2026-09-26', noon),
    ).toHaveLength(1);
  });

  it('leaves out a party that has not started yet', () => {
    expect(
      getBirthdaySales([makeBirthday({ time: '12:01' })], '2026-09-26', noon),
    ).toHaveLength(0);
  });

  it('leaves out parties on other days', () => {
    expect(
      getBirthdaySales(
        [makeBirthday({ date: '2026-09-25' })],
        '2026-09-26',
        noon,
      ),
    ).toHaveLength(0);
  });
});
