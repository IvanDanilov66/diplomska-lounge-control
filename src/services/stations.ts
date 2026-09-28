import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Station, StationSession, StationType } from '../types/station';
import { parseStation } from '../utils/parsers';
import { parseTab } from '../utils/tab';
import {
  getSessionEndTime,
  sessionToSale,
  sessionToTabItem,
} from '../utils/timer';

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

export async function changeSession(
  stationId: string,
  change: (session: StationSession | null) => StationSession | null,
): Promise<void> {
  const stationRef = doc(db, 'stations', stationId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(stationRef);
    const station = snapshot.exists()
      ? parseStation(snapshot.id, snapshot.data())
      : null;
    if (!station) throw new Error('This station no longer exists.');

    transaction.update(stationRef, { session: change(station.session) });
  });
}

export async function endSession(
  stationId: string,
  startedAt: number,
  now: number,
  userId: string,
): Promise<void> {
  const stationRef = doc(db, 'stations', stationId);

  await runTransaction(db, async (transaction) => {
    const stationSnapshot = await transaction.get(stationRef);
    const station = stationSnapshot.exists()
      ? parseStation(stationSnapshot.id, stationSnapshot.data())
      : null;
    const session = station?.session;

    if (!station || !session || session.startedAt !== startedAt) return;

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
          { ...sale, createdBy: userId },
        );
      }
    }

    transaction.update(stationRef, { session: null });
  });
}
