import type { Birthday, BirthdayDrink, BirthdayInput } from '../types/birthday';
import type { Sale } from '../types/sale';
import { getBusinessDate, parseDateKey, toDateKey } from './date';
import { formatClockTime, parseTimeInput } from './time';

const BASE_PRICE = 8500;
const INCLUDED_CHILDREN = 25;
const PRICE_PER_EXTRA_CHILD = 350;
const PARTY_LENGTH_MINUTES = 120;
const MINUTE = 60 * 1000;
const MAX_CHILD_AGE = 18;
const MAX_CHILDREN = 200;
const MAX_PRICE = 100000;
const PHONE_PATTERN = /^[0-9 +()/-]{6,30}$/;

export type BirthdayFormValues = {
  parentName: string;
  phone: string;
  childName: string;
  childAge: string;
  childCount: string;
  time: string;
  present3d: string;
  description: string;
};

export const emptyBirthdayForm: BirthdayFormValues = {
  parentName: '',
  phone: '',
  childName: '',
  childAge: '',
  childCount: '',
  time: '',
  present3d: '',
  description: '',
};

export function calculateBirthdayPrice(childCount: number): number {
  const extraChildren = Math.max(0, childCount - INCLUDED_CHILDREN);

  return BASE_PRICE + extraChildren * PRICE_PER_EXTRA_CHILD;
}

export function getBirthdayPrice(birthday: Birthday): number {
  return birthday.priceOverride ?? calculateBirthdayPrice(birthday.childCount);
}

export function validateBirthdayPrice(text: string): number | string {
  const price = Number(text);

  if (!text.trim() || !Number.isFinite(price) || price < 0) {
    return 'Enter a price of 0 or more.';
  }
  if (price > MAX_PRICE) return `The price can be at most ${MAX_PRICE} MKD.`;

  return price;
}

export function toBirthdaySaleId(birthdayId: string): string {
  return `birthday_${birthdayId}`;
}

export function findBirthdayForSale(
  birthdays: Birthday[],
  sale: Sale,
): Birthday | null {
  return (
    birthdays.find((birthday) => toBirthdaySaleId(birthday.id) === sale.id) ??
    null
  );
}

export function toBirthdayFormValues(birthday: Birthday): BirthdayFormValues {
  return {
    parentName: birthday.parentName,
    phone: birthday.phone,
    childName: birthday.childName,
    childAge: String(birthday.childAge),
    childCount: String(birthday.childCount),
    time: formatClockTime(birthday.startsAt),
    present3d: birthday.present3d,
    description: birthday.description,
  };
}

function isWholeNumberBetween(value: number, min: number, max: number) {
  return Number.isInteger(value) && value >= min && value <= max;
}

export function validateBirthday(
  values: BirthdayFormValues,
  dateKey: string,
): BirthdayInput | string {
  const day = parseDateKey(dateKey);
  const time = parseTimeInput(values.time);
  const childAge = Number(values.childAge);
  const childCount = Number(values.childCount);

  if (!day) return 'The date of the booking is not valid.';
  if (!values.parentName.trim() || !values.childName.trim()) {
    return 'Enter the parent name and the child name.';
  }
  if (!PHONE_PATTERN.test(values.phone.trim())) {
    return 'Enter a phone number (at least 6 digits, like 070 123 456).';
  }
  if (!isWholeNumberBetween(childAge, 1, MAX_CHILD_AGE)) {
    return `The age must be a whole number from 1 to ${MAX_CHILD_AGE}.`;
  }
  if (!isWholeNumberBetween(childCount, 1, MAX_CHILDREN)) {
    return `The number of children must be from 1 to ${MAX_CHILDREN}.`;
  }
  if (!time) return 'Enter the time like 930 or 14:30.';

  const [hours, minutes] = time.split(':').map(Number);
  day.setHours(hours, minutes);

  return {
    startsAt: day.getTime(),
    parentName: values.parentName.trim(),
    phone: values.phone.trim(),
    childName: values.childName.trim(),
    childAge,
    childCount,
    present3d: values.present3d.trim(),
    description: values.description.trim(),
  };
}

export function canChangeBirthday(
  startsAt: number,
  now: number,
  isAdmin: boolean,
): boolean {
  return isAdmin || startsAt > now;
}

export function getBirthdaysForDate(
  birthdays: Birthday[],
  dateKey: string,
): Birthday[] {
  return birthdays
    .filter((birthday) => toDateKey(new Date(birthday.startsAt)) === dateKey)
    .sort((a, b) => a.startsAt - b.startsAt);
}

export function getPartyEnd(birthday: Birthday): number {
  return birthday.startsAt + PARTY_LENGTH_MINUTES * MINUTE;
}

export function isPartyRunning(birthday: Birthday, now: number): boolean {
  return now >= birthday.startsAt && now < getPartyEnd(birthday);
}

export function canChangeDrinks(
  birthday: Birthday,
  now: number,
  isAdmin: boolean,
): boolean {
  return isAdmin || isPartyRunning(birthday, now);
}

export type DrinkSummary = {
  count: number;
  value: number;
  byProduct: { label: string; count: number }[];
};

export function summarizeDrinks(drinks: BirthdayDrink[]): DrinkSummary {
  const counts = new Map<string, number>();

  for (const drink of drinks) {
    counts.set(drink.label, (counts.get(drink.label) ?? 0) + 1);
  }

  return {
    count: drinks.length,
    value: drinks.reduce((sum, drink) => sum + drink.price, 0),
    byProduct: [...counts]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
  };
}

export function birthdayToSale(birthday: Birthday): Sale {
  return {
    id: toBirthdaySaleId(birthday.id),
    businessDate: getBusinessDate(new Date(birthday.startsAt)),
    label: `${birthday.childName} : Birthday`,
    category: 'birthday',
    source: 'birthday',
    amount: getBirthdayPrice(birthday),
    durationMinutes: PARTY_LENGTH_MINUTES,
    startedAt: birthday.startsAt,
    endedAt: getPartyEnd(birthday),
    stationId: null,
    productId: null,
    customerName: birthday.parentName,
  };
}

export function getBirthdaySales(
  birthdays: Birthday[],
  businessDate: string,
  now: number,
): Sale[] {
  return birthdays
    .filter((birthday) => birthday.startsAt <= now)
    .map(birthdayToSale)
    .filter((sale) => sale.businessDate === businessDate);
}
