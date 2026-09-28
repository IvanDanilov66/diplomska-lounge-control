import FormError from '../components/ui/FormError';
import Panel from '../components/ui/Panel';
import { Table, Td, Th } from '../components/ui/Table';
import { useAuditLog } from '../hooks/useAuditLog';
import type { AuditAction, AuditEntry } from '../types/audit';
import { formatAuditTime, isGivenForFree } from '../utils/audit';
import { formatAmount } from '../utils/money';

const actionBadges: Record<AuditAction, { label: string; className: string }> =
  {
    edit: { label: 'Edited', className: 'bg-accent/20 text-accent' },
    delete: { label: 'Deleted', className: 'bg-danger/20 text-danger' },
    'timer-stop': {
      label: 'Stopped early',
      className: 'bg-warning/20 text-warning',
    },
    'timer-remove-time': {
      label: 'Time removed',
      className: 'bg-warning/20 text-warning',
    },
    'timer-start-later': {
      label: 'Start moved',
      className: 'bg-warning/20 text-warning',
    },
    'tab-item-remove': {
      label: 'Removed from tab',
      className: 'bg-danger/20 text-danger',
    },
  };

function ChangeCell({ entry }: { entry: AuditEntry }) {
  const before = `${formatAmount(entry.before.amount)} MKD, ${entry.before.durationMinutes} min`;

  if (entry.after === null) {
    return <span className="text-muted line-through">{before}</span>;
  }

  const after = `${formatAmount(entry.after.amount)} MKD, ${entry.after.durationMinutes} min`;

  return (
    <span>
      <span className="text-muted">{before}</span> → <strong>{after}</strong>
    </span>
  );
}

export default function HistoryPage() {
  const log = useAuditLog();

  return (
    <Panel>
      <h2 className="mb-2 text-2xl font-semibold">History</h2>
      <p className="mb-4 text-muted">
        Every edited or deleted sale, every shortened timer and every timer
        removed from a tab, newest first. Entries can never be changed.
      </p>

      <FormError message={log.error ?? ''} />

      <Table>
        <thead>
          <tr>
            <Th>When</Th>
            <Th>Who</Th>
            <Th>Action</Th>
            <Th>Item</Th>
            <Th>Change</Th>
            <Th>Reason</Th>
          </tr>
        </thead>
        <tbody>
          {log.data.map((entry) => (
            <tr
              key={entry.id}
              className={isGivenForFree(entry) ? 'bg-warning/10' : ''}
            >
              <Td className="whitespace-nowrap">{formatAuditTime(entry.at)}</Td>
              <Td>{entry.userName}</Td>
              <Td>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap uppercase ${actionBadges[entry.action].className}`}
                >
                  {actionBadges[entry.action].label}
                </span>
              </Td>
              <Td>
                {entry.saleLabel}
                <span className="block text-xs text-muted">
                  {entry.businessDate}
                </span>
              </Td>
              <Td className="whitespace-nowrap">
                <ChangeCell entry={entry} />
                {entry.detail && (
                  <span className="block text-xs text-muted">
                    {entry.detail}
                  </span>
                )}
                {isGivenForFree(entry) && (
                  <span className="block text-xs font-bold text-warning">
                    Given for free
                  </span>
                )}
              </Td>
              <Td className="min-w-48">
                {entry.reason || <span className="text-muted">—</span>}
              </Td>
            </tr>
          ))}
          {!log.isLoading && log.data.length === 0 && (
            <tr>
              <Td colSpan={6} className="text-center text-muted">
                Nothing has been changed yet.
              </Td>
            </tr>
          )}
          {log.isLoading && (
            <tr>
              <Td colSpan={6} className="text-center text-muted">
                Loading…
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </Panel>
  );
}
