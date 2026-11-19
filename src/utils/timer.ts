import type { TimerAuditAction } from '../types/audit';
import type { NewSale } from '../types/sale';
import type { Station, StationSession, TimerView } from '../types/station';
import type { TabItem } from '../types/tab';
import { getBusinessDate } from './date';
import { calculateTimePrice } from './pricing';
import type { SaleChanges } from './saleEdit';
import { formatClockTime } from './time';

const MINUTE = 60 * 1000;

// Changes smaller than this are not "shortening" (network delay, rounding).
// firestore.rules uses the same 60000 ms.
export const SHORTEN_TOLERANCE_MS = MINUTE;

export const idleTimer: TimerView = {
  mode: null,
  isRunning: false,
  seconds: 0,
  billedMinutes: 0,
  tabId: null,
};

// ---------- Reading a session ----------

export function getElapsedMs(session: StationSession, now: number): number {
  const currentRun =
    session.runningSince === null ? 0 : Math.max(0, now - session.runningSince);

  return session.elapsedMs + currentRun;
}

export function getRemainingMs(session: StationSession, now: number): number {
  return Math.max(
    0,
    session.plannedMinutes * MINUTE - getElapsedMs(session, now),
  );
}

export function isFinished(session: StationSession, now: number): boolean {
  return (
    session.mode === 'countdown' &&
    session.runningSince !== null &&
    getRemainingMs(session, now) === 0
  );
}

export function getBilledMinutes(session: StationSession, now: number): number {
  if (session.mode === 'countdown') return session.plannedMinutes;

  return Math.ceil(getElapsedMs(session, now) / MINUTE);
}

export function getSessionEndTime(
  session: StationSession,
  now: number,
): number {
  if (!isFinished(session, now) || session.runningSince === null) return now;

  return (
    session.runningSince + session.plannedMinutes * MINUTE - session.elapsedMs
  );
}

export function getTimerView(
  session: StationSession | null,
  now: number,
): TimerView {
  if (!session) return idleTimer;

  const seconds =
    session.mode === 'countdown'
      ? Math.ceil(getRemainingMs(session, now) / 1000)
      : Math.floor(getElapsedMs(session, now) / 1000);

  return {
    mode: session.mode,
    isRunning: session.runningSince !== null,
    seconds,
    billedMinutes: getBilledMinutes(session, now),
    tabId: session.tabId,
  };
}

// ---------- Changing a session (every function returns a NEW session) ----------

export function addMinutes(
  session: StationSession | null,
  minutes: number,
  now: number,
  tabId: string | null,
  paid = false,
): StationSession | null {
  if (!session) {
    if (minutes <= 0) return null;

    return {
      mode: 'countdown',
      startedAt: now,
      plannedMinutes: minutes,
      runningSince: now,
      elapsedMs: 0,
      tabId,
      logCount: 0,
      paid,
    };
  }

  if (session.mode === 'stopwatch') {
    return {
      ...session,
      elapsedMs: Math.max(0, getElapsedMs(session, now) + minutes * MINUTE),
      runningSince: session.runningSince === null ? null : now,
    };
  }

  return {
    ...session,
    plannedMinutes: Math.max(0, session.plannedMinutes + minutes),
  };
}

export function startStopwatch(
  now: number,
  tabId: string | null,
  paid = false,
): StationSession {
  return {
    mode: 'stopwatch',
    startedAt: now,
    plannedMinutes: 0,
    runningSince: now,
    elapsedMs: 0,
    tabId,
    logCount: 0,
    paid,
  };
}

export function pause(session: StationSession, now: number): StationSession {
  if (session.runningSince === null) return session;

  return {
    ...session,
    elapsedMs: getElapsedMs(session, now),
    runningSince: null,
  };
}

export function resume(session: StationSession, now: number): StationSession {
  if (session.runningSince !== null) return session;

  return { ...session, runningSince: now };
}

export function setStartTime(
  session: StationSession,
  startedAt: number,
  now: number,
): StationSession {
  if (session.runningSince === null) {
    return { ...session, startedAt, elapsedMs: Math.max(0, now - startedAt) };
  }

  return { ...session, startedAt, elapsedMs: 0, runningSince: startedAt };
}

export function setSessionTab(
  session: StationSession,
  tabId: string | null,
): StationSession {
  return { ...session, tabId };
}

export function resolveStartTime(time: string, now: number): number | null {
  const [hours, minutes] = time.split(':').map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;

  const start = new Date(now);
  start.setHours(hours, minutes, 0, 0);

  if (start.getTime() > now) {
    start.setDate(start.getDate() - 1);
  }

  return start.getTime();
}

// ---------- Changes that need a reason ----------

export function isShortened(
  before: StationSession,
  after: StationSession,
  now: number,
): boolean {
  return (
    after.plannedMinutes < before.plannedMinutes ||
    getElapsedMs(after, now) < getElapsedMs(before, now) - SHORTEN_TOLERANCE_MS
  );
}

export function isStoppedEarly(session: StationSession, now: number): boolean {
  return (
    session.mode === 'countdown' &&
    getRemainingMs(session, now) > SHORTEN_TOLERANCE_MS
  );
}

export function describeTimerChange(
  before: StationSession,
  after: StationSession | null,
  now: number,
): { action: TimerAuditAction; detail: string } {
  if (after === null) {
    const minutesLeft = Math.ceil(getRemainingMs(before, now) / MINUTE);
    return {
      action: 'timer-stop',
      detail: `Stopped with ${minutesLeft} min left`,
    };
  }

  if (after.startedAt > before.startedAt) {
    return {
      action: 'timer-start-later',
      detail: `Start ${formatClockTime(before.startedAt)} → ${formatClockTime(after.startedAt)}`,
    };
  }

  const removedMinutes =
    before.mode === 'countdown'
      ? before.plannedMinutes - after.plannedMinutes
      : Math.round(
          (getElapsedMs(before, now) - getElapsedMs(after, now)) / MINUTE,
        );

  return {
    action: 'timer-remove-time',
    detail: `Removed ${removedMinutes} min`,
  };
}

export function getTimerAuditId(
  stationId: string,
  before: StationSession,
  after: StationSession | null,
): string {
  return after === null
    ? `${stationId}_${before.startedAt}_stop`
    : `${stationId}_${after.startedAt}_${after.logCount}`;
}

function toBilled(
  station: Station,
  session: StationSession,
  now: number,
): SaleChanges {
  const minutes = getBilledMinutes(session, now);

  return {
    amount: calculateTimePrice(minutes, station.pricePerMinute),
    durationMinutes: minutes,
  };
}

export function createTimerAuditEntry(
  station: Station,
  before: StationSession,
  after: StationSession | null,
  now: number,
  reason: string,
) {
  const { action, detail } = describeTimerChange(before, after, now);

  return {
    action,
    saleId: `${station.id}_${before.startedAt}`,
    saleLabel: station.name,
    businessDate: getBusinessDate(new Date(before.startedAt)),
    before: toBilled(station, before, now),
    after: toBilled(station, after ?? before, now),
    detail,
    reason,
  };
}

// ---------- Turning a finished session into money ----------

export function sessionToSale(
  station: Station,
  session: StationSession,
  endedAt: number,
): NewSale {
  const minutes = getBilledMinutes(session, endedAt);

  return {
    businessDate: getBusinessDate(new Date(session.startedAt)),
    label: `${station.name} - ${minutes}m`,
    category: station.type,
    source: 'timer',
    amount: calculateTimePrice(minutes, station.pricePerMinute),
    durationMinutes: minutes,
    startedAt: session.startedAt,
    endedAt,
    stationId: station.id,
    productId: null,
    customerName: null,
  };
}

export function sessionToTabItem(
  station: Station,
  session: StationSession,
  endedAt: number,
  id: string,
): TabItem {
  const sale = sessionToSale(station, session, endedAt);

  return {
    id,
    label: sale.label,
    category: sale.category,
    price: sale.amount,
    durationMinutes: sale.durationMinutes,
    stationId: station.id,
    productId: null,
    startedAt: sale.startedAt,
    endedAt,
  };
}

// ---------- Reading a session from the database ----------

export function parseSession(value: unknown): StationSession | null {
  if (typeof value !== 'object' || value === null) return null;

  const data = value as Record<string, unknown>;

  if (
    (data.mode !== 'countdown' && data.mode !== 'stopwatch') ||
    typeof data.startedAt !== 'number' ||
    typeof data.plannedMinutes !== 'number' ||
    typeof data.elapsedMs !== 'number' ||
    (data.runningSince !== null && typeof data.runningSince !== 'number')
  ) {
    return null;
  }

  return {
    mode: data.mode,
    startedAt: data.startedAt,
    plannedMinutes: data.plannedMinutes,
    runningSince: data.runningSince,
    elapsedMs: data.elapsedMs,
    tabId: typeof data.tabId === 'string' ? data.tabId : null,
    logCount: typeof data.logCount === 'number' ? data.logCount : 0,
    paid: typeof data.paid === 'boolean' ? data.paid : false,
  };
}
