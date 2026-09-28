import { subscribeToRecentAuditEntries } from '../services/auditLog';
import { useLiveCollection } from './useLiveCollection';

export function useAuditLog() {
  return useLiveCollection(subscribeToRecentAuditEntries);
}
