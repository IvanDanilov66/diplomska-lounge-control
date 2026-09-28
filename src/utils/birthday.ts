import type { Birthday, BirthdayInput } from '../types/birthday';
import type { Sale } from '../types/sale';
import { getBusinessDate, parseDateKey, toDateKey } from './date';
import { formatClockTime, parseTimeInput } from './time';

const BASE_PRICE = 8500;
const INCLUDED_CHILDREN = 25;
const PRICE_PER_EXTRA_CHILD = 350;
const PARTY_LENGTH_MINUTES = 120;
const MAX_CHILD_AGE = 18;
const MAX_CHILDREN = 200;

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

export function birthdayToSale(birthday: Birthday): Sale {
  return {
    id: `birthday_${birthday.id}`,
    businessDate: getBusinessDate(new Date(birthday.startsAt)),
    label: `${birthday.childName} : Birthday`,
    category: 'birthday',
    source: 'birthday',
    amount: calculateBirthdayPrice(birthday.childCount),
    durationMinutes: PARTY_LENGTH_MINUTES,
    startedAt: birthday.startsAt,
    endedAt: birthday.startsAt + PARTY_LENGTH_MINUTES * 60 * 1000,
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
