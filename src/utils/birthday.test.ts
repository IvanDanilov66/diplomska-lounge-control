import { describe, expect, it } from 'vitest';
import type { Birthday, BirthdayDrink } from '../types/birthday';
import {
  birthdayToSale,
  calculateBirthdayPrice,
  canChangeBirthday,
  canChangeDrinks,
  emptyBirthdayForm,
  findBirthdayForSale,
  getBirthdayPrice,
  getBirthdaySales,
  getBirthdaysForDate,
  getPartyEnd,
  isPartyRunning,
  summarizeDrinks,
  toBirthdayFormValues,
  validateBirthday,
  validateBirthdayPrice,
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
    phone: '070 123 456',
    childName: 'Mila',
    childAge: 7,
    childCount: 20,
    present3d: '',
    description: '',
    priceOverride: null,
    createdBy: 'u1',
    ...overrides,
  };
}

function makeForm(overrides: Partial<BirthdayFormValues>): BirthdayFormValues {
  return {
    ...emptyBirthdayForm,
    parentName: 'Elena',
    phone: '070 123 456',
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

describe('getBirthdayPrice', () => {
  it('uses the normal price when the admin has not changed it', () => {
    expect(getBirthdayPrice(makeBirthday({ childCount: 30 }))).toBe(10250);
  });

  it('uses the price the admin set, even 0', () => {
    expect(getBirthdayPrice(makeBirthday({ priceOverride: 7000 }))).toBe(7000);
    expect(getBirthdayPrice(makeBirthday({ priceOverride: 0 }))).toBe(0);
  });
});

describe('validateBirthdayPrice', () => {
  it('reads a valid price', () => {
    expect(validateBirthdayPrice('7500')).toBe(7500);
    expect(validateBirthdayPrice('0')).toBe(0);
  });

  it.each(['', '  ', 'abc', '-100', '100001'])('rejects "%s"', (text) => {
    expect(typeof validateBirthdayPrice(text)).toBe('string');
  });
});

describe('findBirthdayForSale', () => {
  it('finds the booking behind a birthday sale', () => {
    const birthdays = [makeBirthday({ id: 'a' }), makeBirthday({ id: 'b' })];
    const sale = birthdayToSale(birthdays[1]);

    expect(findBirthdayForSale(birthdays, sale)?.id).toBe('b');
  });

  it('returns null for a normal sale', () => {
    const sale = { ...birthdayToSale(makeBirthday({})), id: 'xyz' };
    expect(findBirthdayForSale([makeBirthday({})], sale)).toBeNull();
  });
});

describe('validateBirthday', () => {
  it('turns the form into a booking with one start timestamp', () => {
    expect(
      validateBirthday(
        makeForm({ parentName: '  Elena ', phone: ' +389 70/123-456 ' }),
        '2026-09-26',
      ),
    ).toEqual({
      startsAt: at(26, 14, 30),
      parentName: 'Elena',
      phone: '+389 70/123-456',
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
    ['a missing phone', { phone: '   ' }],
    ['a too short phone', { phone: '12345' }],
    ['a phone with letters', { phone: '070 ABC 456' }],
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

  it('uses the price the admin set', () => {
    expect(birthdayToSale(makeBirthday({ priceOverride: 6000 })).amount).toBe(
      6000,
    );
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

describe('free drinks during the party', () => {
  const party = makeBirthday({ startsAt: at(26, 12) });

  it('lasts two hours', () => {
    expect(getPartyEnd(party)).toBe(at(26, 14));
  });

  it('is running from the start until just before the end', () => {
    expect(isPartyRunning(party, at(26, 11, 59))).toBe(false);
    expect(isPartyRunning(party, at(26, 12))).toBe(true);
    expect(isPartyRunning(party, at(26, 13, 59))).toBe(true);
    expect(isPartyRunning(party, at(26, 14))).toBe(false);
  });

  it('lets an employee change drinks only while it runs', () => {
    expect(canChangeDrinks(party, at(26, 13), false)).toBe(true);
    expect(canChangeDrinks(party, at(26, 15), false)).toBe(false);
    expect(canChangeDrinks(party, at(26, 15), true)).toBe(true);
  });

  it('counts the drinks, their value and each product', () => {
    const drink = (
      id: string,
      label: string,
      price: number,
    ): BirthdayDrink => ({
      id,
      productId: label,
      label,
      price,
      createdBy: 'u1',
      at: at(26, 12, 30),
    });

    expect(
      summarizeDrinks([
        drink('1', 'Fanta', 100),
        drink('2', 'Coca-Cola', 100),
        drink('3', 'Fanta', 100),
        drink('4', 'Water', 60),
      ]),
    ).toEqual({
      count: 4,
      value: 360,
      byProduct: [
        { label: 'Fanta', count: 2 },
        { label: 'Coca-Cola', count: 1 },
        { label: 'Water', count: 1 },
      ],
    });
  });

  it('is empty when nothing was served', () => {
    expect(summarizeDrinks([])).toEqual({ count: 0, value: 0, byProduct: [] });
  });
});
