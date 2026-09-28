import type { Birthday } from '../types/birthday';
import type { Sale } from '../types/sale';

const BASE_PRICE = 8500;
const INCLUDED_CHILDREN = 25;
const PRICE_PER_EXTRA_CHILD = 350;
const PARTY_LENGTH_MINUTES = 120;

export function calculateBirthdayPrice(childCount: number): number {
  const extraChildren = Math.max(0, childCount - INCLUDED_CHILDREN);

  return BASE_PRICE + extraChildren * PRICE_PER_EXTRA_CHILD;
}

export function getBirthdaysForDate(
  birthdays: Birthday[],
  date: string,
): Birthday[] {
  return birthdays
    .filter((birthday) => birthday.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function getBirthdayStart(birthday: Birthday): number {
  const [year, month, day] = birthday.date.split('-').map(Number);
  const [hours, minutes] = birthday.time.split(':').map(Number);

  return new Date(year, month - 1, day, hours, minutes).getTime();
}

export function birthdayToSale(birthday: Birthday): Sale {
  const startedAt = getBirthdayStart(birthday);

  return {
    id: `birthday_${birthday.id}`,
    businessDate: birthday.date,
    label: `${birthday.childName} : Birthday`,
    category: 'birthday',
    source: 'birthday',
    amount: calculateBirthdayPrice(birthday.childCount),
    durationMinutes: PARTY_LENGTH_MINUTES,
    startedAt,
    endedAt: startedAt + PARTY_LENGTH_MINUTES * 60 * 1000,
    stationId: null,
    productId: null,
    customerName: birthday.parentName,
  };
}

export function getBirthdaySales(
  birthdays: Birthday[],
  date: string,
  now: number,
): Sale[] {
  return getBirthdaysForDate(birthdays, date)
    .filter((birthday) => getBirthdayStart(birthday) <= now)
    .map(birthdayToSale);
}
