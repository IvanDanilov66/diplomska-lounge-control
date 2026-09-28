import type { SaleChanges } from '../utils/saleEdit';

export type AuditAction = 'edit' | 'delete';

export type AuditEntry = {
  id: string;
  action: AuditAction;
  saleId: string;
  saleLabel: string;
  businessDate: string;
  before: SaleChanges;
  after: SaleChanges | null;
  reason: string;
  userName: string;
  at: number;
};
