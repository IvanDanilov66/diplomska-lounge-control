export type StationType = 'PS5' | 'VR' | 'PC';

export type Station = {
  id: string;
  name: string;
  type: StationType;
  pricePerMinute: number;
  order: number;
};

export type TimerMode = 'countdown' | 'stopwatch';

export type TimerView = {
  mode: TimerMode | null;
  isRunning: boolean;
  seconds: number;
  billedMinutes: number;
  tabId: string | null;
};
