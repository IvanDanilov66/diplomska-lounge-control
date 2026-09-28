import { describe, expect, it } from 'vitest';
import type { Sale } from '../types/sale';
import { salesToCsv } from './csv';

const sale: Sale = {
  id: 'x1',
  businessDate: '2026-09-25',
  label: 'PS5 #1 - 60m',
  category: 'PS5',
  source: 'timer',
  amount: 300,
  durationMinutes: 60,
  startedAt: new Date(2026, 8, 25, 16, 0).getTime(),
  endedAt: new Date(2026, 8, 25, 17, 0).getTime(),
  stationId: 's1',
  productId: null,
  customerName: null,
};

describe('salesToCsv', () => {
  it('starts with a header row', () => {
    const [header] = salesToCsv([]).split('\n');
    expect(header).toBe(
      '"Business date","Start","End","Item","Customer / Source","Duration (min)","Amount (MKD)"',
    );
  });

  it('writes one row per sale', () => {
    const [, row] = salesToCsv([sale]).split('\n');
    expect(row).toBe(
      '"2026-09-25","16:00","17:00","PS5 #1 - 60m","timer","60","300"',
    );
  });

  it('uses the customer name when there is one', () => {
    const [, row] = salesToCsv([{ ...sale, customerName: 'Marko' }]).split(
      '\n',
    );
    expect(row).toContain('"Marko"');
  });

  it('escapes quotes inside values', () => {
    const [, row] = salesToCsv([{ ...sale, label: 'The "big" party' }]).split(
      '\n',
    );
    expect(row).toContain('"The ""big"" party"');
  });
});
