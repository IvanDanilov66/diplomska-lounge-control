import type { TimerView } from '../types/station';

export type TimerAlert = 'tick' | 'end';

const TICK_FROM_SECONDS = 10;

function isRunningCountdown(view: TimerView): boolean {
  return view.mode === 'countdown' && view.isRunning;
}

export function getTimerAlert(
  previous: TimerView | null,
  current: TimerView,
): TimerAlert | null {
  if (!previous || !isRunningCountdown(previous) || previous.seconds === 0) {
    return null;
  }

  const reachedZero = current.mode === 'countdown' && current.seconds === 0;
  const endedByAnotherTablet = current.mode === null && previous.seconds <= 1;

  if (reachedZero || endedByAnotherTablet) return 'end';

  if (
    isRunningCountdown(current) &&
    current.seconds < previous.seconds &&
    current.seconds <= TICK_FROM_SECONDS
  ) {
    return 'tick';
  }

  return null;
}
