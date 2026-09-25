import { ArrowLeft, Trash2 } from 'lucide-react';
import { Link, useParams } from 'react-router';
import Button from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonClasses';
import Panel from '../components/ui/Panel';
import { Table, Td, Th } from '../components/ui/Table';
import { mockProducts } from '../data/mockProducts';
import { mockTabs } from '../data/mockTabs';
import { formatAmount } from '../utils/money';
import { getTabTotal } from '../utils/tab';
import { formatClockTime } from '../utils/time';

export default function TabDetailPage() {
  const { tabId } = useParams();
  const tab = mockTabs.find((t) => t.id === tabId);

  if (!tab) {
    return (
      <Panel className="mx-auto max-w-xl text-center">
        <p className="mb-6 text-muted">
          This tab does not exist or was already closed.
        </p>
        <Link to="/tabs" className={buttonClasses('primary')}>
          Back to tabs
        </Link>
      </Panel>
    );
  }

  const total = getTabTotal(tab);
  const isEmpty = tab.items.length === 0;

  return (
    <Panel className="mx-auto max-w-3xl">
      <Link to="/tabs" className={`${buttonClasses('ghost', 'sm')} mb-4`}>
        <ArrowLeft size={14} /> Back to Tabs
      </Link>

      <h2 className="text-2xl font-semibold">{tab.customerName}'s Tab</h2>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {mockProducts.map((product) => (
          <Button
            key={product.id}
            variant="ghost"
            size="sm"
            className="shrink-0 whitespace-nowrap"
          >
            + {product.name}
          </Button>
        ))}
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Item</Th>
            <Th>Start Time</Th>
            <Th>Mins</Th>
            <Th>Price</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {tab.items.map((item) => (
            <tr key={item.id}>
              <Td>{item.label}</Td>
              <Td>{formatClockTime(item.startedAt)}</Td>
              <Td>{item.durationMinutes || '-'}</Td>
              <Td>{formatAmount(item.price)} MKD</Td>
              <Td className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${item.label}`}
                >
                  <Trash2 size={14} />
                </Button>
              </Td>
            </tr>
          ))}
          {isEmpty && (
            <tr>
              <Td colSpan={5} className="text-center text-muted">
                Empty tab. Run a station assigned to {tab.customerName} or add a
                drink!
              </Td>
            </tr>
          )}
        </tbody>
      </Table>

      <div className="mt-8 flex items-center justify-between gap-4 max-sm:flex-col-reverse max-sm:items-stretch">
        <Button variant="danger" size="sm">
          Delete Tab
        </Button>
        <div className="flex items-center gap-4 max-sm:justify-between">
          <h3 className="text-xl font-semibold text-success">
            Total: {formatAmount(total)} MKD
          </h3>
          <Button disabled={isEmpty}>Checkout</Button>
        </div>
      </div>
    </Panel>
  );
}
