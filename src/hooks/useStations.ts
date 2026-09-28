import { subscribeToStations } from '../services/stations';
import { useLiveCollection } from './useLiveCollection';

export function useStations() {
  return useLiveCollection(subscribeToStations);
}
