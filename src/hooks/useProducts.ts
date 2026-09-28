import { subscribeToProducts } from '../services/products';
import { useLiveCollection } from './useLiveCollection';

export function useProducts() {
  return useLiveCollection(subscribeToProducts);
}
