import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Station, StationType } from '../types/station';
import { parseStation } from '../utils/parsers';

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
