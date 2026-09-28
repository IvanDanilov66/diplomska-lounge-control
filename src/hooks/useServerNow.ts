import { useEffect, useState } from 'react';
import { serverNow, syncServerClock } from '../services/serverClock';

export function useServerNow(): number {
  const [now, setNow] = useState(() => serverNow());

  useEffect(() => {
    syncServerClock().then(() => setNow(serverNow()));

    const intervalId = window.setInterval(() => setNow(serverNow()), 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  return now;
}
