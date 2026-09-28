import type { AuditAction, AuditEntry } from '../types/audit';
import type { SaleChanges } from './saleEdit';

type DocumentData = Record<string, unknown>;

const auditActions: readonly string[] = [
  'edit',
  'delete',
  'timer-stop',
  'timer-remove-time',
  'timer-start-later',
  'tab-item-remove',
];

function isRemoval(action: AuditAction): boolean {
  return action === 'delete' || action === 'tab-item-remove';
}

function isAuditAction(value: unknown): value is AuditAction {
  return typeof value === 'string' && auditActions.includes(value);
}

type HasToMillis = { toMillis: () => number };

function hasToMillis(value: unknown): value is HasToMillis {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as HasToMillis).toMillis === 'function'
  );
}

export function toMillis(value: unknown): number | null {
  if (typeof value === 'number') return value;
  if (hasToMillis(value)) return value.toMillis();
  return null;
}

function toChanges(value: unknown): SaleChanges | null {
  if (typeof value !== 'object' || value === null) return null;

  const { amount, durationMinutes } = value as Record<string, unknown>;
  if (typeof amount !== 'number' || typeof durationMinutes !== 'number')
    return null;

  return { amount, durationMinutes };
}

export function parseAuditEntry(
  id: string,
  data: DocumentData,
): AuditEntry | null {
  const at = toMillis(data.at);
  const before = toChanges(data.before);
  const after = toChanges(data.after);

  if (!isAuditAction(data.action)) return null;
  if (typeof data.saleId !== 'string' || typeof data.saleLabel !== 'string')
    return null;
  if (at === null || before === null) return null;
  if (!isRemoval(data.action) && after === null) return null;

  return {
    id,
    action: data.action,
    saleId: data.saleId,
    saleLabel: data.saleLabel,
    businessDate:
      typeof data.businessDate === 'string' ? data.businessDate : '',
    before,
    after: isRemoval(data.action) ? null : after,
    detail: typeof data.detail === 'string' ? data.detail : '',
    reason: typeof data.reason === 'string' ? data.reason : '',
    userName: typeof data.userName === 'string' ? data.userName : 'Unknown',
    at,
  };
}

export function isGivenForFree(entry: AuditEntry): boolean {
  return (
    entry.action === 'edit' &&
    entry.after !== null &&
    entry.after.amount === 0 &&
    entry.before.amount > 0
  );
}

export function formatAuditTime(timestamp: number): string {
  const date = new Date(timestamp);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');

  return `${dd}.${mm}. ${hh}:${min}`;
}
