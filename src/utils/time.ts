export function formatTimer(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatClockTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  return `${hh}:${mm}`;
}

export function parseTimeInput(input: string): string | null {
  const value = input.trim();
  let hours: number;
  let minutes: number;

  if (/^\d{1,2}$/.test(value)) {
    hours = Number(value);
    minutes = 0;
  } else if (/^\d{3,4}$/.test(value)) {
    hours = Number(value.slice(0, -2));
    minutes = Number(value.slice(-2));
  } else if (/^\d{1,2}:\d{2}$/.test(value)) {
    [hours, minutes] = value.split(':').map(Number);
  } else {
    return null;
  }

  if (hours > 23 || minutes > 59) return null;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
