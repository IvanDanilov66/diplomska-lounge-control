import { Trash2 } from 'lucide-react';
import type { Sale, SaleSource } from '../../types/sale';
import { formatAmount } from '../../utils/money';
import { formatClockTime } from '../../utils/time';
import Button from '../ui/Button';
import { Table, Td, Th } from '../ui/Table';

const sourceLabels: Record<SaleSource, string> = {
  timer: 'Direct',
  tab: 'Tab',
  direct: 'Direct sale',
  manual: 'Manual',
  birthday: 'Birthday',
};

type SalesTableProps = {
  sales: Sale[];
  isLoading: boolean;
  onDelete: (sale: Sale) => void;
};

export default function SalesTable({
  sales,
  isLoading,
  onDelete,
}: SalesTableProps) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Item / Station</Th>
          <Th>Start Time</Th>
          <Th>Customer / Source</Th>
          <Th>Duration</Th>
          <Th>Amount (MKD)</Th>
          <Th>
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {sales.map((sale) => (
          <tr key={sale.id}>
            <Td>{sale.label}</Td>
            <Td>{formatClockTime(sale.startedAt)}</Td>
            <Td>{sale.customerName ?? sourceLabels[sale.source]}</Td>
            <Td>
              {sale.durationMinutes ? `${sale.durationMinutes} min` : '-'}
            </Td>
            <Td className="font-semibold text-success">
              {formatAmount(sale.amount)}
            </Td>
            <Td className="text-right">
              {sale.source === 'birthday' ? (
                <span className="text-xs text-muted">Edit in calendar</span>
              ) : (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => onDelete(sale)}
                  aria-label={`Delete ${sale.label}`}
                >
                  <Trash2 size={16} />
                </Button>
              )}
            </Td>
          </tr>
        ))}
        {!isLoading && sales.length === 0 && (
          <tr>
            <Td colSpan={6} className="text-center text-muted">
              No sales on this day.
            </Td>
          </tr>
        )}
        {isLoading && (
          <tr>
            <Td colSpan={6} className="text-center text-muted">
              Loading…
            </Td>
          </tr>
        )}
      </tbody>
    </Table>
  );
}
