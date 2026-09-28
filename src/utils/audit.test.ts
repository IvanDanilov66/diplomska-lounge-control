import { describe, expect, it } from 'vitest';
import type { AuditEntry } from '../types/audit';
import { formatAuditTime, isGivenForFree, parseAuditEntry } from './audit';

const at = new Date(2026, 8, 28, 21, 14).getTime();

const editData = {
  action: 'edit',
  saleId: 's1',
  saleLabel: 'PS5 #1 - 30m',
  businessDate: '2026-09-28',
  before: { amount: 150, durationMinutes: 30 },
  after: { amount: 0, durationMinutes: 30 },
  reason: 'Birthday of a regular customer',
  userId: 'u1',
  userName: 'Ana',
  at: { toMillis: () => at },
};

describe('parseAuditEntry', () => {
  it('reads an edit and turns the Firestore time into milliseconds', () => {
    expect(parseAuditEntry('s1_1', editData)).toEqual({
      id: 's1_1',
      action: 'edit',
      saleId: 's1',
      saleLabel: 'PS5 #1 - 30m',
      businessDate: '2026-09-28',
      before: { amount: 150, durationMinutes: 30 },
      after: { amount: 0, durationMinutes: 30 },
      detail: '',
      reason: 'Birthday of a regular customer',
      userName: 'Ana',
      at,
    });
  });

  it('reads a timer change with its detail', () => {
    const entry = parseAuditEntry('vr1_1000_1', {
      ...editData,
      action: 'timer-remove-time',
      saleLabel: 'VR 1',
      after: { amount: 70, durationMinutes: 20 },
      detail: 'Removed 10 min',
    });
    expect(entry?.action).toBe('timer-remove-time');
    expect(entry?.detail).toBe('Removed 10 min');
  });

  it('reads a removed tab item, which has no "after"', () => {
    const entry = parseAuditEntry('t1_i1_removed', {
      ...editData,
      action: 'tab-item-remove',
      after: null,
      detail: "Removed from Marko's tab",
    });
    expect(entry?.action).toBe('tab-item-remove');
    expect(entry?.after).toBeNull();
  });

  it('reads a delete, which has no "after"', () => {
    const entry = parseAuditEntry('s1_deleted', {
      ...editData,
      action: 'delete',
      after: null,
    });
    expect(entry?.action).toBe('delete');
    expect(entry?.after).toBeNull();
  });

  it.each([
    ['an unknown action', { ...editData, action: 'hack' }],
    ['a missing time', { ...editData, at: null }],
    ['an edit without "after"', { ...editData, after: null }],
    [
      'a timer change without "after"',
      { ...editData, action: 'timer-stop', after: null },
    ],
    ['a broken "before"', { ...editData, before: { amount: '150' } }],
  ])('rejects %s', (_, data) => {
    expect(parseAuditEntry('x', data)).toBeNull();
  });
});

describe('isGivenForFree', () => {
  const entry = parseAuditEntry('s1_1', editData) as AuditEntry;

  it('flags an edit that made a paid sale free', () => {
    expect(isGivenForFree(entry)).toBe(true);
  });

  it('does not flag a normal price change', () => {
    expect(
      isGivenForFree({ ...entry, after: { amount: 100, durationMinutes: 30 } }),
    ).toBe(false);
  });

  it('does not flag a delete', () => {
    expect(isGivenForFree({ ...entry, action: 'delete', after: null })).toBe(
      false,
    );
  });
});

describe('formatAuditTime', () => {
  it('shows day, month, hours and minutes', () => {
    expect(formatAuditTime(new Date(2026, 0, 5, 9, 7).getTime())).toBe(
      '05.01. 09:07',
    );
  });
});
