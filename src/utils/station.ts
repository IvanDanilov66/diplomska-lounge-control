import type { Station } from '../types/station';

export function sortByOrder(stations: Station[]): Station[] {
  return [...stations].sort((a, b) => a.order - b.order);
}
