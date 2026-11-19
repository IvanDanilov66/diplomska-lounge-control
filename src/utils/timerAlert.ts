import type { TimerView } from '../types/station';

export type TimerAlert = 'tick' | 'end';

const TICK_FROM_SECONDS = 10;

function isRunningCountdown(view: TimerView): boolean {
  return view.mode === 'countdown' && view.isRunning;
}

function isRunningSession(view: TimerView): boolean {
  return (
    (view.mode === 'countdown' || view.mode === 'stopwatch') && view.isRunning
  );
}

export function getTimerAlert(
  previous: TimerView | null,
  current: TimerView,
): TimerAlert | null {
  if (!previous || !isRunningSession(previous)) {
    return null;
  }

  // A running countdown that already reached zero has already ended with the
  // end tone, so stay quiet from there on.
  if (previous.mode === 'countdown' && previous.seconds === 0) {
    return null;
  }

  const reachedZero = current.mode === 'countdown' && current.seconds === 0;

  if (reachedZero) {
    return 'end';
  }

  // The session ended: the countdown was stopped early or the stopwatch was stopped.
  if (current.mode === null) {
    return 'end';
  }

  if (
    isRunningCountdown(current) &&
    current.seconds < previous.seconds &&
    current.seconds <= TICK_FROM_SECONDS
  ) {
    return 'tick';
  }

  return null;
}
