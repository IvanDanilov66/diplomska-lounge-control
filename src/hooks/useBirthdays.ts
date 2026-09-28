import { useCallback } from 'react';
import { subscribeToBirthdays } from '../services/birthdays';
import type { Birthday } from '../types/birthday';
import { useLiveCollection } from './useLiveCollection';

export function useBirthdays(start: number, end: number) {
  const subscribe = useCallback(
    (
      onData: (birthdays: Birthday[]) => void,
      onError: (error: Error) => void,
    ) => subscribeToBirthdays(start, end, onData, onError),
    [start, end],
  );

  return useLiveCollection(subscribe);
}
