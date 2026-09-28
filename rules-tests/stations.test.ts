import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { beforeEach, describe, it } from 'vitest';
import {
  adminDb,
  EMPLOYEE,
  employeeDb,
  MINUTE,
  seed,
  todayKey,
} from './setup.ts';

const station = { name: 'PS5 #1', type: 'PS5', pricePerMinute: 5, order: 0 };

let startedAt: number;

function countdown(overrides: Record<string, unknown> = {}) {
  return {
    mode: 'countdown',
    startedAt,
    plannedMinutes: 30,
    runningSince: startedAt,
    elapsedMs: 0,
    tabId: null,
    logCount: 0,
    ...overrides,
  };
}

function timerEntry(action: string) {
  return {
    action,
    saleId: `ps1_${startedAt}`,
    saleLabel: 'PS5 #1',
    businessDate: todayKey(),
    before: { amount: 150, durationMinutes: 30 },
    after: { amount: 100, durationMinutes: 20 },
    detail: 'Removed 10 min',
    reason: 'Console froze',
    userId: EMPLOYEE,
    userName: 'Ana',
    at: serverTimestamp(),
  };
}

function withEntry(
  db: Firestore,
  session: Record<string, unknown> | null,
  entryId: string,
  action: string,
) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'stations/ps1'), { session });
  batch.set(doc(db, `auditLog/${entryId}`), timerEntry(action));
  return batch.commit();
}

beforeEach(async () => {
  startedAt = Date.now() - 10 * MINUTE;
  await seed('stations/ps1', { ...station, session: countdown() });
});

describe('stations: settings', () => {
  it('lets only the admin add a station', async () => {
    await assertSucceeds(addDoc(collection(adminDb(), 'stations'), station));
    await assertFails(addDoc(collection(employeeDb(), 'stations'), station));
  });

  it('lets only the admin change the order of the stations', async () => {
    await assertSucceeds(
      updateDoc(doc(adminDb(), 'stations/ps1'), { order: 3 }),
    );
    await assertFails(
      updateDoc(doc(employeeDb(), 'stations/ps1'), { order: 4 }),
    );
  });

  it('does not let an employee change the price per minute', async () => {
    await assertFails(
      updateDoc(doc(employeeDb(), 'stations/ps1'), { pricePerMinute: 1 }),
    );
  });
});

describe('stations: normal timer use needs no reason', () => {
  it('lets an employee add time', async () => {
    await assertSucceeds(
      updateDoc(doc(employeeDb(), 'stations/ps1'), {
        session: countdown({ plannedMinutes: 45 }),
      }),
    );
  });

  it('lets an employee pause', async () => {
    await assertSucceeds(
      updateDoc(doc(employeeDb(), 'stations/ps1'), {
        session: countdown({
          runningSince: null,
          elapsedMs: Date.now() - startedAt,
        }),
      }),
    );
  });

  it('lets an employee stop a stopwatch', async () => {
    await seed('stations/ps1', {
      ...station,
      session: countdown({ mode: 'stopwatch', plannedMinutes: 0 }),
    });

    await assertSucceeds(
      updateDoc(doc(employeeDb(), 'stations/ps1'), { session: null }),
    );
  });
});

describe('stations: shortening needs a history entry', () => {
  it('refuses removed minutes without a history entry', async () => {
    await assertFails(
      updateDoc(doc(employeeDb(), 'stations/ps1'), {
        session: countdown({ plannedMinutes: 20 }),
      }),
    );
  });

  it('accepts removed minutes with logCount + 1 and the matching entry', async () => {
    await assertSucceeds(
      withEntry(
        employeeDb(),
        countdown({ plannedMinutes: 20, logCount: 1 }),
        `ps1_${startedAt}_1`,
        'timer-remove-time',
      ),
    );
  });

  it('refuses an entry with the wrong id', async () => {
    await assertFails(
      withEntry(
        employeeDb(),
        countdown({ plannedMinutes: 20, logCount: 1 }),
        `ps1_${startedAt}_7`,
        'timer-remove-time',
      ),
    );
  });

  it('refuses a later start time without a history entry', async () => {
    const later = startedAt + 5 * MINUTE;

    await assertFails(
      updateDoc(doc(employeeDb(), 'stations/ps1'), {
        session: countdown({ startedAt: later, runningSince: later }),
      }),
    );
  });

  it('refuses stopping a countdown early without a history entry', async () => {
    await assertFails(
      updateDoc(doc(employeeDb(), 'stations/ps1'), { session: null }),
    );
  });

  it('accepts an early stop with its history entry', async () => {
    await assertSucceeds(
      withEntry(employeeDb(), null, `ps1_${startedAt}_stop`, 'timer-stop'),
    );
  });

  it('lets the admin shorten without an entry (the app still logs it)', async () => {
    await assertSucceeds(
      updateDoc(doc(adminDb(), 'stations/ps1'), {
        session: countdown({ plannedMinutes: 20 }),
      }),
    );
  });
});
