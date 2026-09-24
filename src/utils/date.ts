const BUSINESS_DAY_START_HOUR = 2;

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getBusinessDate(date: Date): string {
  const shifted = new Date(date);

  if (shifted.getHours() < BUSINESS_DAY_START_HOUR) {
    shifted.setDate(shifted.getDate() - 1);
  }

  return toDateKey(shifted);
}
