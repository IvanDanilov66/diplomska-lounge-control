import type { Station, TimerView } from '../types/station';
import type { Tab } from '../types/tab';

export const mockStations: Station[] = [
  { id: 's1', name: 'PS5 #1', type: 'PS5', pricePerMinute: 5, order: 0 },
  { id: 's2', name: 'PS5 #2', type: 'PS5', pricePerMinute: 5, order: 1 },
  { id: 's3', name: 'PS5 #3', type: 'PS5', pricePerMinute: 5, order: 2 },
  { id: 's4', name: 'VR 1', type: 'VR', pricePerMinute: 10, order: 3 },
  { id: 's5', name: 'PC 1', type: 'PC', pricePerMinute: 3, order: 4 },
  { id: 's6', name: 'PS5 #4', type: 'PS5', pricePerMinute: 5, order: 5 },
];

export const mockTimers: Partial<Record<string, TimerView>> = {
  s1: {
    mode: 'countdown',
    isRunning: true,
    seconds: 1512,
    billedMinutes: 30,
    tabId: null,
  },
  s2: {
    mode: 'countdown',
    isRunning: true,
    seconds: 245,
    billedMinutes: 15,
    tabId: 't1',
  },
  s3: {
    mode: 'countdown',
    isRunning: true,
    seconds: 42,
    billedMinutes: 10,
    tabId: null,
  },
  s4: {
    mode: 'stopwatch',
    isRunning: true,
    seconds: 754,
    billedMinutes: 13,
    tabId: null,
  },
  s5: {
    mode: 'countdown',
    isRunning: false,
    seconds: 600,
    billedMinutes: 20,
    tabId: 't2',
  },
};

export const idleTimer: TimerView = {
  mode: null,
  isRunning: false,
  seconds: 0,
  billedMinutes: 0,
  tabId: null,
};

export const mockTabs: Tab[] = [
  { id: 't1', customerName: 'Marko' },
  { id: 't2', customerName: 'Ana' },
];
