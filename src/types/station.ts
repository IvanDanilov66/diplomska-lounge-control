export type StationType = 'PS5' | 'VR' | 'PC';

export type TimerMode = 'countdown' | 'stopwatch';

export type StationSession = {
  mode: TimerMode;
  startedAt: number;
  plannedMinutes: number;
  runningSince: number | null;
  elapsedMs: number;
  tabId: string | null;
  logCount: number;
  paid?: boolean;
};

export type Station = {
  id: string;
  name: string;
  type: StationType;
  pricePerMinute: number;
  order: number;
  session: StationSession | null;
};

export type TimerView = {
  mode: TimerMode | null;
  isRunning: boolean;
  seconds: number;
  billedMinutes: number;
  tabId: string | null;
};
