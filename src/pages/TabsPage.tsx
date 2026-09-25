import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';
import { mockTabs } from '../data/mockTabs';
import { formatAmount } from '../utils/money';
import { getTabTotal } from '../utils/tab';

export default function TabsPage() {
  return (
    <Panel className="mx-auto max-w-xl">
      <h2 className="mb-4 text-2xl font-semibold">Customer Tabs</h2>

      <form onSubmit={(e) => e.preventDefault()} className="mb-8 flex gap-2">
        <Input placeholder="New Customer Name" aria-label="New customer name" />
        <Button type="submit" className="shrink-0">
          <Plus size={18} /> Open Tab
        </Button>
      </form>

      {mockTabs.length === 0 ? (
        <p className="text-muted">No active customer tabs.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {mockTabs.map((tab) => (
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
