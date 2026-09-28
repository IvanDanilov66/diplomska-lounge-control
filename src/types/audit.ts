import type { SaleChanges } from '../utils/saleEdit';

export type TimerAuditAction =
  | 'timer-stop'
  | 'timer-remove-time'
  | 'timer-start-later';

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
