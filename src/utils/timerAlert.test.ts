import { describe, expect, it } from 'vitest';
import type { TimerView } from '../types/station';
import { getTimerAlert } from './timerAlert';

function countdown(seconds: number, isRunning = true): TimerView {
  return {
    mode: 'countdown',
    isRunning,
    seconds,
    billedMinutes: 30,
    tabId: null,
  };
}

const idle: TimerView = {
  mode: null,
  isRunning: false,
  seconds: 0,
  billedMinutes: 0,
  tabId: null,
};

describe('getTimerAlert', () => {
  it('ticks every new second in the last 10 seconds', () => {
    expect(getTimerAlert(countdown(11), countdown(10))).toBe('tick');
    expect(getTimerAlert(countdown(2), countdown(1))).toBe('tick');
  });

  it('stays quiet before the last 10 seconds', () => {
    expect(getTimerAlert(countdown(12), countdown(11))).toBeNull();
  });

  it('does not tick twice in the same second', () => {
    expect(getTimerAlert(countdown(5), countdown(5))).toBeNull();
  });

  it('plays the end tone when the countdown reaches zero', () => {
    expect(getTimerAlert(countdown(1), countdown(0))).toBe('end');
  });

  it('plays the end tone when another tablet already ended it', () => {
    expect(getTimerAlert(countdown(1), idle)).toBe('end');
  });

  it('plays the end tone when someone stops the timer early', () => {
    expect(getTimerAlert(countdown(300), idle)).toBe('end');
  });

  it('plays the end tone when a stopwatch is stopped', () => {
    expect(
      getTimerAlert(
        { mode: 'stopwatch', isRunning: true, seconds: 42, billedMinutes: 42, tabId: null },
        idle,
      ),
    ).toBe('end');
  });

  it('stays quiet when time is added in the last seconds', () => {
    expect(getTimerAlert(countdown(5), countdown(605))).toBeNull();
  });

  it('stays quiet while paused, for stopwatches and on the first look', () => {
    expect(getTimerAlert(countdown(6, false), countdown(5, false))).toBeNull();
    expect(
      getTimerAlert(
        { ...countdown(6), mode: 'stopwatch' },
        { ...countdown(5), mode: 'stopwatch' },
      ),
    ).toBeNull();
    expect(getTimerAlert(null, countdown(5))).toBeNull();
  });

  it('plays the end tone only once', () => {
    expect(getTimerAlert(countdown(0), countdown(0))).toBeNull();
    expect(getTimerAlert(countdown(0), idle)).toBeNull();
  });
});
