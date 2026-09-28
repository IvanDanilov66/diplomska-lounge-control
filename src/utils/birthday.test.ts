import { describe, expect, it } from 'vitest';
import type { Birthday } from '../types/birthday';
import {
  birthdayToSale,
  calculateBirthdayPrice,
  canChangeBirthday,
  emptyBirthdayForm,
  getBirthdaySales,
  getBirthdaysForDate,
  toBirthdayFormValues,
  validateBirthday,
  type BirthdayFormValues,
} from './birthday';

function at(day: number, hours: number, minutes = 0): number {
  return new Date(2026, 8, day, hours, minutes).getTime();
}

function makeBirthday(overrides: Partial<Birthday>): Birthday {
  return {
    id: 'b1',
    startsAt: at(26, 12),
    parentName: 'Elena',
    phone: '',
    childName: 'Mila',
    childAge: 7,
    childCount: 20,
    present3d: '',
    description: '',
    createdBy: 'u1',
    ...overrides,
  };
}

function makeForm(overrides: Partial<BirthdayFormValues>): BirthdayFormValues {
  return {
    ...emptyBirthdayForm,
    parentName: 'Elena',
    childName: 'Mila',
    childAge: '7',
    childCount: '20',
    time: '14:30',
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

describe('validateBirthday', () => {
  it('turns the form into a booking with one start timestamp', () => {
    expect(
      validateBirthday(makeForm({ parentName: '  Elena ' }), '2026-09-26'),
    ).toEqual({
      startsAt: at(26, 14, 30),
      parentName: 'Elena',
      phone: '',
      childName: 'Mila',
      childAge: 7,
      childCount: 20,
      present3d: '',
      description: '',
    });
  });

  it('understands short time input like 930', () => {
    const result = validateBirthday(makeForm({ time: '930' }), '2026-09-26');
    expect(typeof result !== 'string' && result.startsAt).toBe(at(26, 9, 30));
  });

  it.each([
    ['an empty parent name', { parentName: '  ' }],
    ['an empty child name', { childName: '' }],
    ['a missing age', { childAge: '' }],
    ['a half age', { childAge: '6.5' }],
    ['zero children', { childCount: '0' }],
    ['a wrong time', { time: '25:00' }],
  ])('rejects %s', (_, overrides) => {
    expect(typeof validateBirthday(makeForm(overrides), '2026-09-26')).toBe(
      'string',
    );
  });

  it('rejects an invalid date', () => {
    expect(typeof validateBirthday(makeForm({}), '2026-02-30')).toBe('string');
  });
});

describe('toBirthdayFormValues', () => {
  it('fills the form back from a saved booking', () => {
    const values = toBirthdayFormValues(
      makeBirthday({ startsAt: at(26, 9, 5) }),
    );
    expect(values.time).toBe('09:05');
    expect(values.childCount).toBe('20');
    expect(validateBirthday(values, '2026-09-26')).toMatchObject({
      startsAt: at(26, 9, 5),
    });
  });
});

describe('canChangeBirthday', () => {
  const noon = at(26, 12);

  it('lets anyone change a party that has not started', () => {
    expect(canChangeBirthday(at(26, 13), noon, false)).toBe(true);
  });

  it('lets only an admin change a party that has started', () => {
    expect(canChangeBirthday(noon, noon, false)).toBe(false);
    expect(canChangeBirthday(noon, noon, true)).toBe(true);
  });
});

describe('getBirthdaysForDate', () => {
  it('keeps only that date, sorted by start time', () => {
    const birthdays = [
      makeBirthday({ id: 'late', startsAt: at(26, 16) }),
      makeBirthday({ id: 'other-day', startsAt: at(27, 10) }),
      makeBirthday({ id: 'early', startsAt: at(26, 9, 30) }),
    ];
    expect(
      getBirthdaysForDate(birthdays, '2026-09-26').map((b) => b.id),
    ).toEqual(['early', 'late']);
  });
});

describe('birthdayToSale', () => {
  it('turns a booking into a two-hour birthday sale', () => {
    const sale = birthdayToSale(makeBirthday({ childCount: 30 }));

    expect(sale.id).toBe('birthday_b1');
    expect(sale.businessDate).toBe('2026-09-26');
    expect(sale.label).toBe('Mila : Birthday');
    expect(sale.category).toBe('birthday');
    expect(sale.amount).toBe(10250);
    expect(sale.endedAt - sale.startedAt).toBe(2 * 60 * 60 * 1000);
  });

  it('counts a party after midnight for the previous business day', () => {
    expect(
      birthdayToSale(makeBirthday({ startsAt: at(27, 1) })).businessDate,
    ).toBe('2026-09-26');
  });
});

describe('getBirthdaySales', () => {
  const noon = at(26, 12);

  it('includes a party that has already started', () => {
    expect(
      getBirthdaySales(
        [makeBirthday({ startsAt: at(26, 11) })],
        '2026-09-26',
        noon,
      ),
    ).toHaveLength(1);
  });

  it('includes a party starting exactly now', () => {
    expect(
      getBirthdaySales([makeBirthday({ startsAt: noon })], '2026-09-26', noon),
    ).toHaveLength(1);
  });

  it('leaves out a party that has not started yet', () => {
    expect(
      getBirthdaySales(
        [makeBirthday({ startsAt: at(26, 12, 1) })],
        '2026-09-26',
        noon,
      ),
    ).toHaveLength(0);
  });

  it('leaves out parties on other days', () => {
    expect(
      getBirthdaySales(
        [makeBirthday({ startsAt: at(25, 12) })],
        '2026-09-26',
        noon,
      ),
    ).toHaveLength(0);
  });
});
