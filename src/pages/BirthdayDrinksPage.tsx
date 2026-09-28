import { ArrowLeft, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useCurrentUser } from '../auth/AuthContext';
import Button from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonClasses';
import FormError from '../components/ui/FormError';
import Panel from '../components/ui/Panel';
import { Table, Td, Th } from '../components/ui/Table';
import { useBirthday } from '../hooks/useBirthday';
import { useBirthdayDrinks } from '../hooks/useBirthdayDrinks';
import { useProducts } from '../hooks/useProducts';
import { useServerNow } from '../hooks/useServerNow';
import { addBirthdayDrink, removeBirthdayDrink } from '../services/birthdays';
import { OutOfStockError } from '../services/sales';
import type { BirthdayDrink } from '../types/birthday';
import type { Product } from '../types/product';
import {
  canChangeDrinks,
  getPartyEnd,
  summarizeDrinks,
} from '../utils/birthday';
import { formatAmount } from '../utils/money';
import { formatClockTime } from '../utils/time';

export default function BirthdayDrinksPage() {
  const { birthdayId = '' } = useParams();
  const user = useCurrentUser();
  const now = useServerNow(30_000);
  const birthday = useBirthday(birthdayId);
  const drinks = useBirthdayDrinks(birthdayId);
  const products = useProducts();
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  if (birthday.isLoading) {
    return <p className="p-8 text-center text-muted">Loading…</p>;
  }

  if (!birthday.data) {
    return (
      <Panel className="mx-auto max-w-xl text-center">
        <p className="mb-6 text-muted">This birthday does not exist.</p>
        <Link to="/tabs" className={buttonClasses('primary')}>
          Back to tabs
        </Link>
      </Panel>
    );
  }

  const party = birthday.data;
  const canChange = canChangeDrinks(party, now, user.role === 'admin');
  const summary = summarizeDrinks(drinks.data);

  const status =
    now < party.startsAt
      ? 'The party has not started yet.'
      : now >= getPartyEnd(party)
        ? 'The party is over.'
        : 'The party is running. Drinks are free (included in the party price).';

  async function run(action: () => Promise<void>, failMessage: string) {
    setError('');
    setIsBusy(true);

    try {
      await action();
    } catch (err) {
      console.error(err);
      setError(err instanceof OutOfStockError ? err.message : failMessage);
    } finally {
      setIsBusy(false);
    }
  }

  function handleAdd(product: Product) {
    run(
      () => addBirthdayDrink(party.id, product, user.uid),
      `Could not add ${product.name}.`,
    );
  }

  function handleRemove(drink: BirthdayDrink) {
    run(
      () => removeBirthdayDrink(party.id, drink),
      `Could not remove ${drink.label}.`,
    );
  }

  return (
    <Panel className="mx-auto max-w-3xl">
      <Link to="/tabs" className={`${buttonClasses('ghost', 'sm')} mb-4`}>
        <ArrowLeft size={14} /> Back to Tabs
      </Link>

      <h2 className="text-2xl font-semibold">
        🎂 {party.childName}'s Birthday
      </h2>
      <p className="text-muted">
        {formatClockTime(party.startsAt)}–{formatClockTime(getPartyEnd(party))}{' '}
        · {party.childCount} kids
      </p>
      <p
        className={`mt-2 text-sm ${canChange ? 'text-success' : 'text-warning'}`}
      >
        {status}
        {!canChange && ' Only the admin can change the drinks now.'}
      </p>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {products.data.map((product) => (
          <Button
            key={product.id}
            variant="ghost"
            size="sm"
            className="shrink-0 whitespace-nowrap"
            onClick={() => handleAdd(product)}
            disabled={!canChange || isBusy || product.stock <= 0}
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
        <FormError message={error || (drinks.error ?? '')} />
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Time</Th>
            <Th>Drink</Th>
            <Th>Value</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {drinks.data.map((drink) => (
            <tr key={drink.id}>
              <Td>{formatClockTime(drink.at)}</Td>
              <Td>{drink.label}</Td>
              <Td className="text-muted">{formatAmount(drink.price)} MKD</Td>
              <Td className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(drink)}
                  disabled={!canChange || isBusy}
                  aria-label={`Remove ${drink.label}`}
                >
                  <Trash2 size={14} />
                </Button>
              </Td>
            </tr>
          ))}
          {!drinks.isLoading && drinks.data.length === 0 && (
            <tr>
              <Td colSpan={4} className="text-center text-muted">
                No drinks served yet.
              </Td>
            </tr>
          )}
        </tbody>
      </Table>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 text-sm text-muted">
          {summary.byProduct.map(({ label, count }) => (
            <span key={label} className="rounded-full bg-black/30 px-3 py-1">
              {label} × {count}
            </span>
          ))}
        </div>
        <h3 className="text-xl font-semibold">
          {summary.count} drinks ·{' '}
          <span className="text-muted">
            {formatAmount(summary.value)} MKD value
          </span>
        </h3>
      </div>
    </Panel>
  );
}
