import { Download } from 'lucide-react';
import { useState } from 'react';
import { useCurrentUser } from '../auth/AuthContext';
import BirthdayPriceDialog from '../components/revenue/BirthdayPriceDialog';
import DeleteSaleDialog from '../components/revenue/DeleteSaleDialog';
import EditSaleDialog from '../components/revenue/EditSaleDialog';
import ManualSaleForm from '../components/revenue/ManualSaleForm';
import RevenueSummary from '../components/revenue/RevenueSummary';
import SalesTable from '../components/revenue/SalesTable';
import Button from '../components/ui/Button';
import FormError from '../components/ui/FormError';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';
import { useBirthdays } from '../hooks/useBirthdays';
import { useProducts } from '../hooks/useProducts';
import { useAllSales } from '../hooks/useAllSales';
import { useSalesForDate } from '../hooks/useSalesForDate';
import { useServerNow } from '../hooks/useServerNow';
import { useStations } from '../hooks/useStations';
import { setBirthdayPrice } from '../services/birthdays';
import {
  addSale,
  deleteSale,
  editSale,
  OutOfStockError,
  sellProduct,
} from '../services/sales';
import type { Birthday } from '../types/birthday';
import type { Product } from '../types/product';
import type { NewSale, Sale } from '../types/sale';
import { findBirthdayForSale, getBirthdaySales } from '../utils/birthday';
import { salesToCsv } from '../utils/csv';
import { getBusinessDate, getBusinessDayRange } from '../utils/date';
import { downloadTextFile } from '../utils/download';
import { sumAmounts, sumByCategory } from '../utils/revenue';
import type { SaleChanges } from '../utils/saleEdit';
import { createDirectSale, getSaleTimestamp } from '../utils/sales';

export default function RevenuePage() {
  const user = useCurrentUser();
  const [pickedDate, setPickedDate] = useState(() =>
    getBusinessDate(new Date()),
  );
  const [actionError, setActionError] = useState('');
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [deletingSale, setDeletingSale] = useState<Sale | null>(null);
  const [pricingBirthday, setPricingBirthday] = useState<Birthday | null>(null);

  const now = useServerNow(60_000);
  const isAdmin = user.role === 'admin';
  const today = getBusinessDate(new Date(now));
  const selectedDate = isAdmin ? pickedDate : today;
  const dayRange = getBusinessDayRange(selectedDate);

  const sales = useSalesForDate(selectedDate);
  const allSales = useAllSales();
  const birthdays = useBirthdays(dayRange.start, dayRange.end);
  const stations = useStations();
  const products = useProducts();

  const reasonRequired = user.role === 'employee';

  const daySales = [
    ...sales.data,
    ...getBirthdaySales(birthdays.data, selectedDate, now),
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

  async function handleSaveEdit(
    sale: Sale,
    changes: SaleChanges,
    reason: string,
  ) {
    await editSale(sale, changes, reason, user);
  }

  async function handleConfirmDelete(sale: Sale, reason: string) {
    await deleteSale(sale, reason, user);
  }

  function handleEditBirthday(sale: Sale) {
    setPricingBirthday(findBirthdayForSale(birthdays.data, sale));
  }

  async function handleSaveBirthdayPrice(
    birthday: Birthday,
    price: number | null,
  ) {
    await setBirthdayPrice(birthday.id, price);
  }

  function handleExport() {
    downloadTextFile(
      `revenue-${selectedDate}.csv`,
      salesToCsv(daySales),
      'text/csv;charset=utf-8',
    );
  }

  function handleExportAll() {
    downloadTextFile(
      'revenue-all.csv',
      salesToCsv(allSales.data),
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
              onChange={(e) => e.target.value && setPickedDate(e.target.value)}
              disabled={!isAdmin}
              title={isAdmin ? undefined : 'Employees can only see today.'}
              aria-label="Business date"
              className="disabled:opacity-60"
            />
          </div>
          <Button
            size="sm"
            onClick={handleExport}
            disabled={daySales.length === 0}
          >
            <Download size={16} /> Export CSV
          </Button>
          {isAdmin && (
            <Button
              size="sm"
              onClick={handleExportAll}
              disabled={allSales.data.length === 0}
            >
              <Download size={16} /> Export all days
            </Button>
          )}
        </div>
      </div>

      <div className="mb-4">
        <FormError message={sales.error ?? birthdays.error ?? actionError} />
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
        canEditBirthdays={isAdmin}
        onEdit={setEditingSale}
        onDelete={setDeletingSale}
        onEditBirthday={handleEditBirthday}
      />

      <EditSaleDialog
        sale={editingSale}
        reasonRequired={reasonRequired}
        onClose={() => setEditingSale(null)}
        onSave={handleSaveEdit}
      />
      <DeleteSaleDialog
        sale={deletingSale}
        reasonRequired={reasonRequired}
        onClose={() => setDeletingSale(null)}
        onDelete={handleConfirmDelete}
      />
      <BirthdayPriceDialog
        birthday={pricingBirthday}
        onClose={() => setPricingBirthday(null)}
        onSave={handleSaveBirthdayPrice}
      />
    </Panel>
  );
}
