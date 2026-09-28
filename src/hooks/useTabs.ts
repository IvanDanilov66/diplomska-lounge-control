import { subscribeToTabs } from '../services/tabs';
import { useLiveCollection } from './useLiveCollection';

export function useTabs() {
  return useLiveCollection(subscribeToTabs);
}
