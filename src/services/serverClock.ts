let offsetMs = 0;
let syncing: Promise<void> | null = null;

async function measureOffset(): Promise<void> {
  try {
    const sentAt = Date.now();
    const response = await fetch(window.location.origin, {
      method: 'HEAD',
      cache: 'no-store',
    });
    const receivedAt = Date.now();
    const header = response.headers.get('Date');

    if (!header) return;

    const serverTime = new Date(header).getTime() + 500;
    offsetMs = serverTime - (sentAt + receivedAt) / 2;
  } catch (error) {
    console.warn(
      'Could not read the server time, using this device clock.',
      error,
    );
  }
}

export function syncServerClock(): Promise<void> {
  syncing ??= measureOffset();

  return syncing;
}

export function serverNow(): number {
  return Math.round(Date.now() + offsetMs);
}
