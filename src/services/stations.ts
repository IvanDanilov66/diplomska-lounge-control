import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  writeBatch,
  type Transaction,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Station, StationSession, StationType } from '../types/station';
import type { AppUser } from '../types/user';
import { parseStation } from '../utils/parsers';
import type { OrderChange } from '../utils/station';
import { parseTab } from '../utils/tab';
import {
  createTimerAuditEntry,
  getSessionEndTime,
  getTimerAuditId,
  isShortened,
  isStoppedEarly,
  sessionToSale,
  sessionToTabItem,
} from '../utils/timer';
import { serverNow } from './serverClock';
import { hasReason } from '../utils/saleEdit';

const stationsRef = collection(db, 'stations');

export type NewStation = {
  name: string;
  type: StationType;
  pricePerMinute: number;
  order: number;
};

export function subscribeToStations(
  onData: (stations: Station[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(stationsRef, orderBy('order')),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) => parseStation(d.id, d.data()))
          .filter((station) => station !== null),
      );
    },
    onError,
  );
}

export async function addStation(station: NewStation): Promise<void> {
  await addDoc(stationsRef, station);
}

export async function deleteStation(stationId: string): Promise<void> {
  await deleteDoc(doc(db, 'stations', stationId));
}

export async function reorderStations(changes: OrderChange[]): Promise<void> {
  const batch = writeBatch(db);

  for (const { id, order } of changes) {
    batch.update(doc(db, 'stations', id), { order });
  }

  await batch.commit();
}

export class ReasonRequiredError extends Error {
  constructor() {
    super('This change shortens the time, so it needs a reason.');
    this.name = 'ReasonRequiredError';
  }
}

export type TimerLog = {
  reason: string;
  user: AppUser;
};

function writeTimerAudit(
  transaction: Transaction,
  station: Station,
  before: StationSession,
  after: StationSession | null,
  now: number,
  log: TimerLog,
) {
  transaction.set(
    doc(db, 'auditLog', getTimerAuditId(station.id, before, after)),
    {
      ...createTimerAuditEntry(station, before, after, now, log.reason),
      userId: log.user.uid,
      userName: log.user.displayName,
      at: serverTimestamp(),
    },
  );
}

export async function changeSession(
  stationId: string,
  change: (session: StationSession | null) => StationSession | null,
  log: TimerLog | null = null,
): Promise<void> {
  const stationRef = doc(db, 'stations', stationId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(stationRef);
    const station = snapshot.exists()
      ? parseStation(snapshot.id, snapshot.data())
      : null;
    if (!station) throw new Error('This station no longer exists.');

    const now = serverNow();
    const before = station.session;
    const next = change(before);

    if (before && next && isShortened(before, next, now)) {
      if (!log) throw new ReasonRequiredError();

      const logged = { ...next, logCount: before.logCount + 1 };
      transaction.update(stationRef, { session: logged });
      if (hasReason(log.reason)) {
        writeTimerAudit(transaction, station, before, logged, now, log);
      }
      return;
    }

    transaction.update(stationRef, { session: next });
  });
}

export async function endSession(
  stationId: string,
  startedAt: number,
  now: number,
  user: AppUser,
  log: TimerLog | null = null,
): Promise<void> {
  const stationRef = doc(db, 'stations', stationId);

  await runTransaction(db, async (transaction) => {
    const stationSnapshot = await transaction.get(stationRef);
    const station = stationSnapshot.exists()
      ? parseStation(stationSnapshot.id, stationSnapshot.data())
      : null;
    const session = station?.session;

    if (!station || !session || session.startedAt !== startedAt) return;

    const stoppedEarly = isStoppedEarly(session, now);
    if (stoppedEarly && !log) throw new ReasonRequiredError();

    const tabRef = session.tabId ? doc(db, 'tabs', session.tabId) : null;
    const tabSnapshot = tabRef ? await transaction.get(tabRef) : null;
    const tab = tabSnapshot?.exists()
      ? parseTab(tabSnapshot.id, tabSnapshot.data())
      : null;

    const endedAt = getSessionEndTime(session, now);
    const sale = sessionToSale(station, session, endedAt);

    if (sale.durationMinutes > 0) {
      if (tabRef && tab) {
        const item = sessionToTabItem(
          station,
          session,
          endedAt,
          crypto.randomUUID(),
        );
        transaction.update(tabRef, { items: [...tab.items, item] });
      } else {
        transaction.set(
          doc(db, 'sales', `${station.id}_${session.startedAt}`),
          { ...sale, createdBy: user.uid },
        );
      }
    }

    if (stoppedEarly && log && hasReason(log.reason)) {
      writeTimerAudit(transaction, station, session, null, now, log);
    }

    transaction.update(stationRef, { session: null });
  });
}
