import type { ReactNode } from 'react';
import { useServerNow } from '../hooks/useServerNow';
import { useStations } from '../hooks/useStations';
import { useTimerSounds } from '../hooks/useTimerSounds';
import { TimerSoundContext } from './TimerSoundContext';

export default function TimerSoundProvider({
  children,
}: {
  children: ReactNode;
}) {
  const stations = useStations();
  const now = useServerNow();
  const timerSounds = useTimerSounds(stations.data, now);

  return (
    <TimerSoundContext.Provider value={timerSounds}>
      {children}
    </TimerSoundContext.Provider>
  );
}
