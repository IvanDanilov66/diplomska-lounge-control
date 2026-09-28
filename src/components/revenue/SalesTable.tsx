import { Edit2, Trash2 } from 'lucide-react';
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
  canEditBirthdays: boolean;
  onEdit: (sale: Sale) => void;
  onDelete: (sale: Sale) => void;
  onEditBirthday: (sale: Sale) => void;
};

export default function SalesTable({
  sales,
  isLoading,
  canEditBirthdays,
  onEdit,
  onDelete,
  onEditBirthday,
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
            <Td>
              {sale.source === 'birthday' ? (
                canEditBirthdays ? (
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => onEditBirthday(sale)}
                      aria-label={`Change the price of ${sale.label}`}
                    >
                      <Edit2 size={16} />
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs text-muted">Edit in calendar</span>
                )
              ) : (
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    onClick={() => onEdit(sale)}
                    aria-label={`Edit ${sale.label}`}
                  >
                    <Edit2 size={16} />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onDelete(sale)}
                    aria-label={`Delete ${sale.label}`}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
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
