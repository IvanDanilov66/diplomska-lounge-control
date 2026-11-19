import { useCallback } from 'react';
import { subscribeToAllSales } from '../services/sales';
import type { Sale } from '../types/sale';
import { useLiveCollection } from './useLiveCollection';

export function useAllSales() {
  const subscribe = useCallback(
    (onData: (sales: Sale[]) => void, onError: (error: Error) => void) =>
      subscribeToAllSales(onData, onError),
    [],
  );

  return useLiveCollection(subscribe);
}
