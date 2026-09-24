import { describe, expect, it } from 'vitest';
import type { TimerView } from '../types/station';
import { getStationStatus } from './stationStatus';

function makeTimer(overrides: Partial<TimerView>): TimerView {
  return {
    mode: 'countdown',
    isRunning: true,
    seconds: 1000,
    billedMinutes: 30,
    tabId: null,
    ...overrides,
  };
}

describe('getStationStatus', () => {
  it('is idle when there is no session', () => {
    expect(getStationStatus(makeTimer({ mode: null, isRunning: false }))).toBe(
      'idle',
    );
  });

  it('is paused when a session exists but is not running', () => {
    expect(getStationStatus(makeTimer({ isRunning: false }))).toBe('paused');
  });

  it('is free time for a running stopwatch', () => {
    expect(
      getStationStatus(makeTimer({ mode: 'stopwatch', seconds: 30 })),
    ).toBe('free');
  });

  it('is active with more than 5 minutes left', () => {
    expect(getStationStatus(makeTimer({ seconds: 301 }))).toBe('active');
  });

  it('is warning at exactly 5 minutes left', () => {
    expect(getStationStatus(makeTimer({ seconds: 300 }))).toBe('warning');
  });

  it('is warning just above 1 minute left', () => {
    expect(getStationStatus(makeTimer({ seconds: 61 }))).toBe('warning');
  });

  it('is danger at 1 minute or less', () => {
    expect(getStationStatus(makeTimer({ seconds: 60 }))).toBe('danger');
  });
});
