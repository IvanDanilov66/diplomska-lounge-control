import type { Tab } from '../types/tab';

export const mockTabs: Tab[] = [
  {
    id: 't1',
    customerName: 'Marko',
    items: [
      {
        id: 'i1',
        label: 'PS5 #3 - 30m',
        price: 150,
        durationMinutes: 30,
        stationId: 's3',
        startedAt: new Date(2026, 8, 25, 18, 5).getTime(),
      },
      {
        id: 'i2',
        label: 'Coca-Cola',
        price: 100,
        durationMinutes: 0,
        stationId: null,
        startedAt: new Date(2026, 8, 25, 18, 40).getTime(),
      },
      {
        id: 'i3',
        label: 'Chips',
        price: 80,
        durationMinutes: 0,
        stationId: null,
        startedAt: new Date(2026, 8, 25, 18, 42).getTime(),
      },
    ],
  },
  {
    id: 't2',
    customerName: 'Ana',
    items: [
      {
        id: 'i4',
        label: 'Red Bull',
        price: 150,
        durationMinutes: 0,
        stationId: null,
        startedAt: new Date(2026, 8, 25, 19, 10).getTime(),
      },
    ],
  },
  {
    id: 't3',
    customerName: 'Stefan',
    items: [],
  },
];
