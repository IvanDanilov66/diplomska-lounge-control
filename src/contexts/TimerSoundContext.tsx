import { createContext, useContext } from 'react';
import { useTimerSounds } from '../hooks/useTimerSounds';

type TimerSoundValue = ReturnType<typeof useTimerSounds>;

export const TimerSoundContext = createContext<TimerSoundValue | null>(null);

export function useTimerSound(): TimerSoundValue {
  const timerSounds = useContext(TimerSoundContext);

  if (!timerSounds) {
    throw new Error('useTimerSound must be used within a TimerSoundProvider.');
  }

  return timerSounds;
}
