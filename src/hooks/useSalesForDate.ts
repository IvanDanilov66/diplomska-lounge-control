import { useCallback } from 'react';
import { subscribeToSalesForDate } from '../services/sales';
import type { Sale } from '../types/sale';
import { useLiveCollection } from './useLiveCollection';

export function useSalesForDate(businessDate: string) {
  const subscribe = useCallback(
    (onData: (sales: Sale[]) => void, onError: (error: Error) => void) =>
      subscribeToSalesForDate(businessDate, onData, onError),
    [businessDate],
  );

  return useLiveCollection(subscribe);
}
