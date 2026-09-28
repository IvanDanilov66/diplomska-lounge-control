import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useCurrentUser } from '../auth/AuthContext';
import Button from '../components/ui/Button';
import FormError from '../components/ui/FormError';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';
import { useTabs } from '../hooks/useTabs';
import { createTab } from '../services/tabs';
import { formatAmount } from '../utils/money';
import { getTabTotal } from '../utils/tab';

export default function TabsPage() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const tabs = useTabs();
  const [customerName, setCustomerName] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const name = customerName.trim();
    if (!name) {
      setError("Type the customer's name.");
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      const tabId = await createTab(name, user.uid);
      navigate(`/tabs/${tabId}`);
    } catch (err) {
      console.error(err);
      setError('Could not open the tab. Check the connection and try again.');
      setIsSaving(false);
    }
  }

  return (
    <Panel className="mx-auto max-w-xl">
      <h2 className="mb-4 text-2xl font-semibold">Customer Tabs</h2>

      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <Input
          placeholder="New Customer Name"
          aria-label="New customer name"
          maxLength={50}
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
        <Button type="submit" className="shrink-0" disabled={isSaving}>
          <Plus size={18} /> Open Tab
        </Button>
      </form>

      <div className="mb-4">
        <FormError message={error || (tabs.error ?? '')} />
      </div>

      {tabs.isLoading && <p className="text-muted">Loading…</p>}

      {!tabs.isLoading && tabs.data.length === 0 && (
        <p className="text-muted">No active customer tabs.</p>
      )}

      {tabs.data.length > 0 && (
        <ul className="flex flex-col gap-2">
          {tabs.data.map((tab) => (
            <li key={tab.id}>
              <Link
                to={`/tabs/${tab.id}`}
                className="flex justify-between rounded-lg border-b border-border bg-black/20 p-4 transition hover:bg-white/5"
              >
                <span className="font-semibold">{tab.customerName}</span>
                <span>{formatAmount(getTabTotal(tab))} MKD</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
