import { useCallback } from 'react';
import { subscribeToBirthdayDrinks } from '../services/birthdays';
import type { BirthdayDrink } from '../types/birthday';
import { useLiveCollection } from './useLiveCollection';

export function useBirthdayDrinks(birthdayId: string) {
  const subscribe = useCallback(
    (
      onData: (drinks: BirthdayDrink[]) => void,
      onError: (error: Error) => void,
    ) => subscribeToBirthdayDrinks(birthdayId, onData, onError),
    [birthdayId],
  );

  return useLiveCollection(subscribe);
}
