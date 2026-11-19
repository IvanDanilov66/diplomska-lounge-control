import { ArrowLeft, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useCurrentUser } from '../auth/AuthContext';
import Button from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonClasses';
import FormError from '../components/ui/FormError';
import Panel from '../components/ui/Panel';
import ReasonDialog, {
  type ReasonRequest,
} from '../components/ui/ReasonDialog';
import { Table, Td, Th } from '../components/ui/Table';
import { useProducts } from '../hooks/useProducts';
import { useTabs } from '../hooks/useTabs';
import PaidSessionDialog from '../components/stations/PaidSessionDialog';
import { OutOfStockError } from '../services/sales';
import { ReasonRequiredError } from '../services/stations';
import {
  addProductToTab,
  checkoutTab,
  deleteEmptyTab,
  removeTabItem,
} from '../services/tabs';
import type { Product } from '../types/product';
import type { TabItem } from '../types/tab';
import { formatAmount } from '../utils/money';
import { getTabTotal, needsRemovalReason } from '../utils/tab';
import { formatClockTime } from '../utils/time';

export default function TabDetailPage() {
  const { tabId } = useParams();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const tabs = useTabs();
  const products = useProducts();
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [reasonRequest, setReasonRequest] = useState<ReasonRequest | null>(
    null,
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const tab = tabs.data.find((t) => t.id === tabId);

  if (tabs.isLoading) {
    return <p className="p-8 text-center text-muted">Loading…</p>;
  }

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

  const currentTab = tab;
  const total = getTabTotal(currentTab);
  const isEmpty = currentTab.items.length === 0;

  async function run(action: () => Promise<void>, failMessage: string) {
    setError('');
    setIsBusy(true);

    try {
      await action();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof OutOfStockError || err instanceof ReasonRequiredError
          ? err.message
          : failMessage,
      );
    } finally {
      setIsBusy(false);
    }
  }

  function handleAddProduct(product: Product) {
    run(
      () => addProductToTab(currentTab.id, product),
      `Could not add ${product.name}.`,
    );
  }

  function handleRemoveItem(item: TabItem) {
    if (needsRemovalReason(item)) {
      setReasonRequest({
        title: `Remove ${item.label}`,
        message: `${formatAmount(item.price)} MKD of played time will be removed from ${currentTab.customerName}'s tab. This is saved in the history.`,
        confirmLabel: 'Remove',
        onConfirm: (reason) =>
          removeTabItem(currentTab.id, item.id, { reason, user }),
      });
      return;
    }

    run(
      () => removeTabItem(currentTab.id, item.id),
      `Could not remove ${item.label}.`,
    );
  }

  function handleDeleteTab() {
    if (!window.confirm(`Delete ${currentTab.customerName}'s empty tab?`))
      return;

    run(async () => {
      await deleteEmptyTab(currentTab);
      navigate('/tabs');
    }, 'Could not delete the tab.');
  }

  async function handleCheckout() {
    setCheckoutOpen(true);
  }

  async function handleCheckoutConfirm() {
    await checkoutTab(currentTab.id, user.uid);
    navigate('/tabs');
  }

  return (
    <Panel className="mx-auto max-w-3xl">
      <Link to="/tabs" className={`${buttonClasses('ghost', 'sm')} mb-4`}>
        <ArrowLeft size={14} /> Back to Tabs
      </Link>

      <h2 className="text-2xl font-semibold">
        {currentTab.customerName}'s Tab
      </h2>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {products.data.map((product) => (
          <Button
            key={product.id}
            variant="ghost"
            size="sm"
            className="shrink-0 whitespace-nowrap"
            onClick={() => handleAddProduct(product)}
            disabled={isBusy || product.stock <= 0}
            title={
              product.stock <= 0 ? 'Out of stock' : `${product.stock} left`
            }
          >
            + {product.name}
            <span className={product.stock <= 0 ? 'text-danger' : 'text-muted'}>
              ({product.stock})
            </span>
          </Button>
        ))}
      </div>

      <div className="mt-2">
        <FormError message={error} />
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
          {currentTab.items.map((item) => (
            <tr key={item.id}>
              <Td>{item.label}</Td>
              <Td>{formatClockTime(item.startedAt)}</Td>
              <Td>{item.durationMinutes || '-'}</Td>
              <Td>{formatAmount(item.price)} MKD</Td>
              <Td className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveItem(item)}
                  disabled={isBusy}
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
                Empty tab. Run a station assigned to {currentTab.customerName}{' '}
                or add a drink!
              </Td>
            </tr>
          )}
        </tbody>
      </Table>

      <div className="mt-8 flex items-center justify-between gap-4 max-sm:flex-col-reverse max-sm:items-stretch">
        <Button
          variant="danger"
          size="sm"
          onClick={handleDeleteTab}
          disabled={isBusy || !isEmpty}
          title={isEmpty ? 'Delete this tab' : 'Remove the items first'}
        >
          Delete Tab
        </Button>
        <div className="flex items-center gap-4 max-sm:justify-between">
          <h3 className="text-xl font-semibold text-success">
            Total: {formatAmount(total)} MKD
          </h3>
          <Button onClick={handleCheckout} disabled={isBusy || isEmpty}>
            Checkout
          </Button>
        </div>
      </div>

      <ReasonDialog
        request={reasonRequest}
        reasonRequired={user.role === 'employee'}
        onClose={() => setReasonRequest(null)}
      />
      <PaidSessionDialog
        open={checkoutOpen}
        amount={total}
        onClose={() => setCheckoutOpen(false)}
        onConfirm={handleCheckoutConfirm}
      />
    </Panel>
  );
}
