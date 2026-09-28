import type { Station } from '../types/station';

export type OrderChange = {
  id: string;
  order: number;
};

export function sortByOrder(stations: Station[]): Station[] {
  return [...stations].sort((a, b) => a.order - b.order);
}

export function getNextOrder(stations: Station[]): number {
  if (stations.length === 0) return 0;

  return Math.max(...stations.map((station) => station.order)) + 1;
}

export function moveStation(
  stations: Station[],
  draggedId: string,
  targetId: string,
): Station[] {
  const from = stations.findIndex((station) => station.id === draggedId);
  const to = stations.findIndex((station) => station.id === targetId);
  if (from === -1 || to === -1 || from === to) return stations;

  const moved = [...stations];
  const [dragged] = moved.splice(from, 1);
  moved.splice(to, 0, dragged);

  return moved;
}

export function getOrderChanges(stations: Station[]): OrderChange[] {
  return stations
    .map((station, index) => ({
      id: station.id,
      order: index,
      old: station.order,
    }))
    .filter((change) => change.order !== change.old)
    .map(({ id, order }) => ({ id, order }));
}
