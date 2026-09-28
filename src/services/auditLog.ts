import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { AuditEntry } from '../types/audit';
import { parseAuditEntry } from '../utils/audit';

const RECENT_LIMIT = 200;

export function subscribeToRecentAuditEntries(
  onData: (entries: AuditEntry[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(
      collection(db, 'auditLog'),
      orderBy('at', 'desc'),
      limit(RECENT_LIMIT),
    ),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) =>
            parseAuditEntry(d.id, d.data({ serverTimestamps: 'estimate' })),
          )
          .filter((entry) => entry !== null),
      );
    },
    onError,
  );
}
