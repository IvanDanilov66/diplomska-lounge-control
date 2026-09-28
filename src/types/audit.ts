import type { SaleChanges } from '../utils/saleEdit';

// Changes that take played time away: shortening a timer or removing a
// finished timer item from a tab.
export type TimerAuditAction =
  | 'timer-stop'
  | 'timer-remove-time'
  | 'timer-start-later'
  | 'tab-item-remove';

export type AuditAction = 'edit' | 'delete' | TimerAuditAction;

export type AuditEntry = {
  id: string;
  action: AuditAction;
  saleId: string;
  saleLabel: string;
  businessDate: string;
  before: SaleChanges;
  after: SaleChanges | null;
  detail: string;
  reason: string;
  userName: string;
  at: number;
};
