import { useEffect, useState } from 'react';
import { serverNow, syncServerClock } from '../services/serverClock';

export function useServerNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => serverNow());

  useEffect(() => {
    syncServerClock().then(() => setNow(serverNow()));

    const intervalId = window.setInterval(
      () => setNow(serverNow()),
      intervalMs,
    );

    return () => window.clearInterval(intervalId);
  }, [intervalMs]);

  return now;
}
