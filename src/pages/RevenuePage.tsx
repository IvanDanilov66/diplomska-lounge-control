import { Download } from 'lucide-react';
import { useState } from 'react';
import ManualSaleForm from '../components/revenue/ManualSaleForm';
import RevenueSummary from '../components/revenue/RevenueSummary';
import SalesTable from '../components/revenue/SalesTable';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';
import { mockBirthdays } from '../data/mockBirthdays';
import { mockProducts } from '../data/mockProducts';
import { mockSales } from '../data/mockSales';
import { mockStations } from '../data/mockStations';
import { getBirthdaySales } from '../utils/birthday';
import { salesToCsv } from '../utils/csv';
import { getBusinessDate } from '../utils/date';
import { downloadTextFile } from '../utils/download';
import { getSalesForDate, sumAmounts, sumByCategory } from '../utils/revenue';

export default function RevenuePage() {
  const [selectedDate, setSelectedDate] = useState(() =>
    getBusinessDate(new Date()),
  );
  const [now] = useState(() => Date.now());

  const daySales = [
    ...getSalesForDate(mockSales, selectedDate),
    ...getBirthdaySales(mockBirthdays, selectedDate, now),
  ].sort((a, b) => b.endedAt - a.endedAt);

  function handleExport() {
    downloadTextFile(
      `revenue-${selectedDate}.csv`,
      salesToCsv(daySales),
      'text/csv;charset=utf-8',
    );
  }

  return (
    <Panel>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">Revenue Overview</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) =>
                e.target.value && setSelectedDate(e.target.value)
              }
              aria-label="Business date"
            />
          </div>
          <Button
            size="sm"
            onClick={handleExport}
            disabled={daySales.length === 0}
          >
            <Download size={16} /> Export CSV
          </Button>
        </div>
      </div>

      <RevenueSummary
        total={sumAmounts(daySales)}
        totals={sumByCategory(daySales)}
      />

      <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-2">
        <span className="mr-2 shrink-0 text-muted">Direct Sale:</span>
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

      <h3 className="mb-4 text-xl font-semibold">
        Sales & Items ({selectedDate})
      </h3>

      <ManualSaleForm stations={mockStations} />

      <SalesTable sales={daySales} />
    </Panel>
  );
}
