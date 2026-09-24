import type { TimerView } from '../types/station';

export type StationStatus =
  | 'idle'
  | 'paused'
  | 'active'
  | 'free'
  | 'warning'
  | 'danger';

export function getStationStatus(timer: TimerView): StationStatus {
  if (timer.mode === null) return 'idle';
  if (!timer.isRunning) return 'paused';
  if (timer.mode === 'stopwatch') return 'free';
  if (timer.seconds <= 60) return 'danger';
  if (timer.seconds <= 300) return 'warning';
  return 'active';
}
