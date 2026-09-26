import { toDateKey } from './date';

export function getCalendarDays(
  year: number,
  monthIndex: number,
): (number | null)[] {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const blanksBefore = (new Date(year, monthIndex, 1).getDay() + 6) % 7;

  const blanks = Array.from({ length: blanksBefore }, () => null);
  const days = Array.from({ length: daysInMonth }, (_, index) => index + 1);

  return [...blanks, ...days];
}

export function toMonthKey(date: Date): string {
  return toDateKey(date).slice(0, 7);
}

export function parseMonthKey(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return null;

  const [year, month] = value.split('-').map(Number);
  if (month < 1 || month > 12) return null;

  return new Date(year, month - 1, 1);
}
