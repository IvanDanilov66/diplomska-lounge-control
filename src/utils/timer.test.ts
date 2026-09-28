import { describe, expect, it } from 'vitest';
import type { Station, StationSession } from '../types/station';
import {
  addMinutes,
  getSessionEndTime,
  getTimerView,
  isFinished,
  parseSession,
  pause,
  resolveStartTime,
  resume,
  sessionToSale,
  sessionToTabItem,
  setStartTime,
  startStopwatch,
} from './timer';

const MINUTE = 60 * 1000;
const t0 = new Date(2026, 8, 28, 18, 0).getTime();

const vr: Station = {
  id: 'vr1',
  name: 'VR 1',
  type: 'VR',
  pricePerMinute: 3.333,
  order: 0,
  session: null,
};

function countdown(minutes: number): StationSession {
  return addMinutes(null, minutes, t0, null) as StationSession;
}

describe('starting a countdown', () => {
  it('starts running when time is added to an idle station', () => {
    const view = getTimerView(countdown(30), t0);

    expect(view.mode).toBe('countdown');
    expect(view.isRunning).toBe(true);
    expect(view.seconds).toBe(30 * 60);
    expect(view.billedMinutes).toBe(30);
  });

  it('does nothing when 0 or negative minutes are added to an idle station', () => {
    expect(addMinutes(null, 0, t0, null)).toBeNull();
    expect(addMinutes(null, -5, t0, null)).toBeNull();
  });

  it('remembers the chosen tab', () => {
    expect(addMinutes(null, 30, t0, 'tab1')?.tabId).toBe('tab1');
  });
});

describe('the countdown is calculated from time, not stored every second', () => {
  it('shows 20 minutes left after 10 of 30 minutes', () => {
    expect(getTimerView(countdown(30), t0 + 10 * MINUTE).seconds).toBe(20 * 60);
  });

  it('never goes below zero', () => {
    expect(getTimerView(countdown(30), t0 + 99 * MINUTE).seconds).toBe(0);
  });

  it('is finished exactly when the time is up', () => {
    const session = countdown(30);

    expect(isFinished(session, t0 + 30 * MINUTE - 1)).toBe(false);
    expect(isFinished(session, t0 + 30 * MINUTE)).toBe(true);
  });

  it('records the moment it reached zero, even if it is ended later', () => {
    expect(getSessionEndTime(countdown(30), t0 + 45 * MINUTE)).toBe(
      t0 + 30 * MINUTE,
    );
  });
});

describe('adding and removing time', () => {
  it('adds minutes to a running countdown', () => {
    const session = addMinutes(
      countdown(30),
      15,
      t0 + MINUTE,
      null,
    ) as StationSession;

    expect(session.plannedMinutes).toBe(45);
    expect(getTimerView(session, t0 + MINUTE).seconds).toBe(44 * 60);
  });

  it('removes minutes but never below 0', () => {
    expect(addMinutes(countdown(30), -40, t0, null)?.plannedMinutes).toBe(0);
  });

  it('moves a stopwatch forward', () => {
    const session = addMinutes(
      startStopwatch(t0, null),
      5,
      t0,
      null,
    ) as StationSession;

    expect(getTimerView(session, t0).seconds).toBe(5 * 60);
  });
});

describe('pause and resume', () => {
  it('freezes the countdown while paused', () => {
    const paused = pause(countdown(30), t0 + 10 * MINUTE);

    expect(getTimerView(paused, t0 + 50 * MINUTE).seconds).toBe(20 * 60);
    expect(getTimerView(paused, t0 + 50 * MINUTE).isRunning).toBe(false);
  });

  it('continues from where it stopped after resuming', () => {
    const paused = pause(countdown(30), t0 + 10 * MINUTE);
    const resumed = resume(paused, t0 + 60 * MINUTE);

    expect(getTimerView(resumed, t0 + 65 * MINUTE).seconds).toBe(15 * 60);
  });

  it('is never finished while paused', () => {
    const paused = pause(countdown(30), t0 + 30 * MINUTE);

    expect(isFinished(paused, t0 + 99 * MINUTE)).toBe(false);
  });
});

describe('stopwatch (free time)', () => {
  it('counts up and bills every started minute', () => {
    const view = getTimerView(
      startStopwatch(t0, null),
      t0 + 12 * MINUTE + 5000,
    );

    expect(view.mode).toBe('stopwatch');
    expect(view.seconds).toBe(12 * 60 + 5);
    expect(view.billedMinutes).toBe(13);
  });

  it('is never finished by itself', () => {
    expect(isFinished(startStopwatch(t0, null), t0 + 999 * MINUTE)).toBe(false);
  });
});

describe('setting the exact start time', () => {
  it('counts the missed minutes on a running countdown', () => {
    const session = setStartTime(countdown(30), t0 - 10 * MINUTE, t0);

    expect(getTimerView(session, t0).seconds).toBe(20 * 60);
    expect(session.startedAt).toBe(t0 - 10 * MINUTE);
  });

  it('turns a time earlier today into today', () => {
    expect(resolveStartTime('17:40', t0)).toBe(
      new Date(2026, 8, 28, 17, 40).getTime(),
    );
  });

  it('turns a time later than now into yesterday', () => {
    expect(resolveStartTime('23:30', t0)).toBe(
      new Date(2026, 8, 27, 23, 30).getTime(),
    );
  });

  it('rejects an empty time', () => {
    expect(resolveStartTime('', t0)).toBeNull();
  });
});

describe('turning a session into money', () => {
  it('charges the planned minutes of a countdown, rounded up to 10 MKD', () => {
    const sale = sessionToSale(vr, countdown(4), t0 + 4 * MINUTE);

    expect(sale.label).toBe('VR 1 - 4m');
    expect(sale.category).toBe('VR');
    expect(sale.source).toBe('timer');
    expect(sale.amount).toBe(20);
    expect(sale.durationMinutes).toBe(4);
  });

  it('charges the played minutes of a stopwatch', () => {
    const sale = sessionToSale(
      vr,
      startStopwatch(t0, null),
      t0 + 29 * MINUTE + 1000,
    );

    expect(sale.durationMinutes).toBe(30);
    expect(sale.amount).toBe(100);
  });

  it('puts a session on a tab with the same price', () => {
    const item = sessionToTabItem(vr, countdown(30), t0 + 30 * MINUTE, 'i1');

    expect(item).toMatchObject({
      id: 'i1',
      label: 'VR 1 - 30m',
      category: 'VR',
      price: 100,
      stationId: 'vr1',
    });
  });
});

describe('parseSession', () => {
  it('reads a saved session', () => {
    expect(parseSession(countdown(30))).toEqual(countdown(30));
  });

  it.each([
    ['nothing', null],
    ['an unknown mode', { ...countdown(30), mode: 'turbo' }],
    ['a text start time', { ...countdown(30), startedAt: 'yesterday' }],
  ])('rejects %s', (_, value) => {
    expect(parseSession(value)).toBeNull();
  });
});
