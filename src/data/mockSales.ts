import type { Sale } from '../types/sale';
import { getBusinessDate } from '../utils/date';

function daysAgoAt(daysAgo: number, hours: number, minutes: number): number {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
}

function makeSale(sale: Omit<Sale, 'businessDate'>): Sale {
  return { ...sale, businessDate: getBusinessDate(new Date(sale.startedAt)) };
}

export const mockSales: Sale[] = [
  makeSale({
    id: 'x1',
    label: 'PS5 #1 - 60m',
    category: 'PS5',
    source: 'timer',
    amount: 300,
    durationMinutes: 60,
    startedAt: daysAgoAt(0, 16, 0),
    endedAt: daysAgoAt(0, 17, 0),
    stationId: 's1',
    customerName: null,
  }),
  makeSale({
    id: 'x2',
    label: 'VR 1 - 20m',
    category: 'VR',
    source: 'timer',
    amount: 200,
    durationMinutes: 20,
    startedAt: daysAgoAt(0, 16, 30),
    endedAt: daysAgoAt(0, 16, 50),
    stationId: 's4',
    customerName: null,
  }),
  makeSale({
    id: 'x3',
    label: 'PS5 #3 - 30m',
    category: 'PS5',
    source: 'tab',
    amount: 150,
    durationMinutes: 30,
    startedAt: daysAgoAt(0, 17, 5),
    endedAt: daysAgoAt(0, 17, 35),
    stationId: 's3',
    customerName: 'Marko',
  }),
  makeSale({
    id: 'x4',
    label: 'Coca-Cola',
    category: 'products',
    source: 'tab',
    amount: 100,
    durationMinutes: 0,
    startedAt: daysAgoAt(0, 17, 40),
    endedAt: daysAgoAt(0, 17, 40),
    stationId: null,
    customerName: 'Marko',
  }),
  makeSale({
    id: 'x5',
    label: 'Red Bull',
    category: 'products',
    source: 'direct',
    amount: 150,
    durationMinutes: 0,
    startedAt: daysAgoAt(0, 18, 10),
    endedAt: daysAgoAt(0, 18, 10),
    stationId: null,
    customerName: null,
  }),
  makeSale({
    id: 'x6',
    label: 'PC 1 - 45m',
    category: 'PC',
    source: 'manual',
    amount: 135,
    durationMinutes: 45,
    startedAt: daysAgoAt(0, 14, 0),
    endedAt: daysAgoAt(0, 14, 45),
    stationId: 's5',
    customerName: null,
  }),
  makeSale({
    id: 'x7',
    label: 'Snacks for group',
    category: 'other',
    source: 'manual',
    amount: 500,
    durationMinutes: 0,
    startedAt: daysAgoAt(0, 19, 0),
    endedAt: daysAgoAt(0, 19, 0),
    stationId: null,
    customerName: null,
  }),
  makeSale({
    id: 'x8',
    label: 'PS5 #2 - 90m',
    category: 'PS5',
    source: 'timer',
    amount: 450,
    durationMinutes: 90,
    startedAt: daysAgoAt(1, 20, 0),
    endedAt: daysAgoAt(1, 21, 30),
    stationId: 's2',
    customerName: null,
  }),
  makeSale({
    id: 'x9',
    label: 'Water',
    category: 'products',
    source: 'direct',
    amount: 60,
    durationMinutes: 0,
    startedAt: daysAgoAt(1, 20, 15),
    endedAt: daysAgoAt(1, 20, 15),
    stationId: null,
    customerName: null,
  }),
];
