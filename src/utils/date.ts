const BUSINESS_DAY_START_HOUR = 2;

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function parseDateKey(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return toDateKey(date) === value ? date : null;
}

export function getBusinessDate(date: Date): string {
  const shifted = new Date(date);

  if (shifted.getHours() < BUSINESS_DAY_START_HOUR) {
    shifted.setDate(shifted.getDate() - 1);
  }

  return toDateKey(shifted);
}

export type TimeRange = {
  start: number;
  end: number;
};

export function getDayRange(dateKey: string, startHour = 0): TimeRange {
  const [year, month, day] = dateKey.split('-').map(Number);

  return {
    start: new Date(year, month - 1, day, startHour).getTime(),
    end: new Date(year, month - 1, day + 1, startHour).getTime(),
  };
}

export function getBusinessDayRange(dateKey: string): TimeRange {
  return getDayRange(dateKey, BUSINESS_DAY_START_HOUR);
}
