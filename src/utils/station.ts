import type { Station } from '../types/station';

export function sortByOrder(stations: Station[]): Station[] {
  return [...stations].sort((a, b) => a.order - b.order);
}

export function getNextOrder(stations: Station[]): number {
  if (stations.length === 0) return 0;

  return Math.max(...stations.map((station) => station.order)) + 1;
}
