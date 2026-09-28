import { Download } from 'lucide-react';
import { useState } from 'react';
import { useCurrentUser } from '../auth/AuthContext';
import ManualSaleForm from '../components/revenue/ManualSaleForm';
import RevenueSummary from '../components/revenue/RevenueSummary';
import SalesTable from '../components/revenue/SalesTable';
import Button from '../components/ui/Button';
import FormError from '../components/ui/FormError';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';
import { mockBirthdays } from '../data/mockBirthdays';
import { useProducts } from '../hooks/useProducts';
import { useSalesForDate } from '../hooks/useSalesForDate';
import { useStations } from '../hooks/useStations';
import {
  addSale,
  deleteSale,
  OutOfStockError,
  sellProduct,
} from '../services/sales';
import type { Product } from '../types/product';
import type { NewSale, Sale } from '../types/sale';
import { getBirthdaySales } from '../utils/birthday';
import { salesToCsv } from '../utils/csv';
import { getBusinessDate } from '../utils/date';
import { downloadTextFile } from '../utils/download';
import { formatAmount } from '../utils/money';
import { sumAmounts, sumByCategory } from '../utils/revenue';
import { createDirectSale, getSaleTimestamp } from '../utils/sales';

export default function RevenuePage() {
  const user = useCurrentUser();
  const [selectedDate, setSelectedDate] = useState(() =>
    getBusinessDate(new Date()),
  );
  const [now] = useState(() => Date.now());
  const [actionError, setActionError] = useState('');

  const sales = useSalesForDate(selectedDate);
  const stations = useStations();
  const products = useProducts();

  const daySales = [
    ...sales.data,
    ...getBirthdaySales(mockBirthdays, selectedDate, now),
  ].sort((a, b) => b.endedAt - a.endedAt);

  async function saveSale(sale: NewSale) {
    await addSale(sale, user.uid);
  }

  async function handleDirectSale(product: Product) {
    setActionError('');

    try {
      await sellProduct(
        createDirectSale(
          product,
          getSaleTimestamp(selectedDate, '', new Date()),
        ),
        user.uid,
      );
    } catch (err) {
      console.error(err);
      setActionError(
        err instanceof OutOfStockError
          ? err.message
          : `Could not sell ${product.name}.`,
      );
    }
  }

  async function handleDeleteSale(sale: Sale) {
    const stockNote = sale.productId ? ' It goes back into stock.' : '';
    if (
      !window.confirm(
        `Delete "${sale.label}" (${formatAmount(sale.amount)} MKD) from the revenue?${stockNote}`,
      )
    ) {
      return;
    }

    setActionError('');

    try {
      await deleteSale(sale);
    } catch (err) {
      console.error(err);
      setActionError(`Could not delete "${sale.label}".`);
    }
  }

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

      <div className="mb-4">
        <FormError message={sales.error ?? actionError} />
      </div>

      <RevenueSummary
        total={sumAmounts(daySales)}
        totals={sumByCategory(daySales)}
      />

      <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-2">
        <span className="mr-2 shrink-0 text-muted">Direct Sale:</span>
        {products.data.map((product) => (
          <Button
            key={product.id}
            variant="ghost"
            size="sm"
            className="shrink-0 whitespace-nowrap"
            onClick={() => handleDirectSale(product)}
            disabled={product.stock <= 0}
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
        {!products.isLoading && products.data.length === 0 && (
          <span className="text-sm text-muted">Add products in Settings.</span>
        )}
      </div>

      <h3 className="mb-4 text-xl font-semibold">
        Sales & Items ({selectedDate})
      </h3>

      <ManualSaleForm
        stations={stations.data}
        businessDate={selectedDate}
        onAdd={saveSale}
      />

      <SalesTable
        sales={daySales}
        isLoading={sales.isLoading}
        onDelete={handleDeleteSale}
      />
    </Panel>
  );
}
