import { useCallback } from 'react';
import { subscribeToBirthday } from '../services/birthdays';
import type { Birthday } from '../types/birthday';
import { useLiveCollection } from './useLiveCollection';

export function useBirthday(birthdayId: string) {
  const subscribe = useCallback(
    (
      onData: (birthdays: Birthday[]) => void,
      onError: (error: Error) => void,
    ) => subscribeToBirthday(birthdayId, onData, onError),
    [birthdayId],
  );

  const result = useLiveCollection(subscribe);

  return { ...result, data: result.data[0] ?? null };
}
