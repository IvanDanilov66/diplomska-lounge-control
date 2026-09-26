import type { Sale } from '../types/sale';
import { formatClockTime } from './time';

function escapeCsv(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function salesToCsv(sales: Sale[]): string {
  const header = [
    'Business date',
    'Start',
    'End',
    'Item',
    'Customer / Source',
    'Duration (min)',
    'Amount (MKD)',
  ];

  const rows = sales.map((sale) => [
    sale.businessDate,
    formatClockTime(sale.startedAt),
    formatClockTime(sale.endedAt),
    sale.label,
    sale.customerName ?? sale.source,
    sale.durationMinutes,
    sale.amount,
  ]);

  return [header, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n');
}
