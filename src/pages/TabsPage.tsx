import { Cake, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useCurrentUser } from '../auth/AuthContext';
import Button from '../components/ui/Button';
import FormError from '../components/ui/FormError';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';
import { useBirthdays } from '../hooks/useBirthdays';
import { useServerNow } from '../hooks/useServerNow';
import { useTabs } from '../hooks/useTabs';
import { createTab } from '../services/tabs';
import { getPartyEnd, isPartyRunning } from '../utils/birthday';
import { getBusinessDate, getBusinessDayRange } from '../utils/date';
import { formatAmount } from '../utils/money';
import { getTabTotal } from '../utils/tab';
import { formatClockTime } from '../utils/time';

export default function TabsPage() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const tabs = useTabs();
  const now = useServerNow(60_000);
  const today = getBusinessDayRange(getBusinessDate(new Date(now)));
  const birthdays = useBirthdays(today.start, today.end);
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

  const startedParties = birthdays.data.filter(
    (birthday) => birthday.startsAt <= now,
  );

  return (
    <Panel className="mx-auto max-w-xl">
      <h2 className="mb-4 text-2xl font-semibold">Customer Tabs</h2>

      {startedParties.length > 0 && (
        <ul className="mb-6 flex flex-col gap-2">
          {startedParties.map((party) => (
            <li key={party.id}>
              <Link
                to={`/tabs/birthday/${party.id}`}
                className="flex items-center justify-between gap-4 rounded-lg border border-pink-400/40 bg-pink-400/10 p-4 transition hover:bg-pink-400/20"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Cake size={18} className="text-pink-400" />
                  {party.childName}'s Birthday
                </span>
                <span className="text-sm text-muted">
                  {formatClockTime(party.startsAt)}–
                  {formatClockTime(getPartyEnd(party))}
                  {isPartyRunning(party, now) ? ' · now' : ' · ended'}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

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
