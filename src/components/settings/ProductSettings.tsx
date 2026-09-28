import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  addProduct,
  changeStock,
  deleteProduct,
} from '../../services/products';
import type { Product } from '../../types/product';
import { formatAmount } from '../../utils/money';
import Button from '../ui/Button';
import FormError from '../ui/FormError';
import Input from '../ui/Input';
import Panel from '../ui/Panel';
import { Table, Td, Th } from '../ui/Table';

type ProductSettingsProps = {
  products: Product[];
  isLoading: boolean;
};

function isWholeNumber(text: string): boolean {
  return /^-?\d+$/.test(text.trim());
}

export default function ProductSettings({
  products,
  isLoading,
}: ProductSettingsProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [restockAmounts, setRestockAmounts] = useState<Record<string, string>>(
    {},
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    const priceValue = Number(price);
    const stockValue = Number(stock);

    if (!trimmedName || !Number.isFinite(priceValue) || priceValue < 0) {
      setError('Enter a name and a price of 0 or more.');
      return;
    }
    if (!isWholeNumber(stock) || stockValue < 0) {
      setError('Stock must be a whole number of 0 or more.');
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await addProduct(trimmedName, priceValue, stockValue);
      setName('');
      setPrice('');
      setStock('');
    } catch (err) {
      console.error(err);
      setError('Could not save the product. Only admins can change products.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRestock(product: Product) {
    const text = restockAmounts[product.id] ?? '';
    const amount = Number(text);

    if (!isWholeNumber(text) || amount === 0) {
      setError(
        'Type how many to add (or a negative number to remove), e.g. 24 or -2.',
      );
      return;
    }
    if (product.stock + amount < 0) {
      setError(`${product.name} only has ${product.stock} in stock.`);
      return;
    }

    setError('');

    try {
      await changeStock(product.id, amount);
      setRestockAmounts({ ...restockAmounts, [product.id]: '' });
    } catch (err) {
      console.error(err);
      setError(`Could not change the stock of ${product.name}.`);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete ${product.name}?`)) return;

    try {
      await deleteProduct(product.id);
    } catch (err) {
      console.error(err);
      setError(`Could not delete ${product.name}.`);
    }
  }

  return (
    <Panel>
      <h2 className="mb-4 text-2xl font-semibold">Drinks & Snacks</h2>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-lg bg-black/20 p-4 sm:grid-cols-3"
      >
        <Input
          placeholder="Product Name"
          aria-label="Product name"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="sm:col-span-3"
        />
        <Input
          type="number"
          min={0}
          step={0.1}
          placeholder="Price (MKD)"
          aria-label="Price in MKD"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <Input
          type="number"
          min={0}
          step={1}
          placeholder="Stock"
          aria-label="Starting stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          required
        />
        <Button type="submit" disabled={isSaving}>
          <Plus size={18} /> {isSaving ? 'Saving…' : 'Add'}
        </Button>
      </form>

      <div className="mt-4">
        <FormError message={error} />
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Price</Th>
            <Th>Stock</Th>
            <Th>Restock</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <Td className="font-semibold">{product.name}</Td>
              <Td className="whitespace-nowrap">
                {formatAmount(product.price)} MKD
              </Td>
              <Td
                className={`font-semibold ${product.stock === 0 ? 'text-danger' : product.stock <= 5 ? 'text-warning' : ''}`}
              >
                {product.stock}
              </Td>
              <Td>
                <div className="flex gap-2">
                  <div className="w-20">
                    <Input
                      type="number"
                      step={1}
                      placeholder="+24"
                      aria-label={`Amount to add to ${product.name}`}
                      value={restockAmounts[product.id] ?? ''}
                      onChange={(e) =>
                        setRestockAmounts({
                          ...restockAmounts,
                          [product.id]: e.target.value,
                        })
                      }
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRestock(product)}
                  >
                    Update
                  </Button>
                </div>
              </Td>
              <Td className="text-right">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(product)}
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 size={16} />
                </Button>
              </Td>
            </tr>
          ))}
          {!isLoading && products.length === 0 && (
            <tr>
              <Td colSpan={5} className="text-center text-muted">
                No products yet.
              </Td>
            </tr>
          )}
          {isLoading && (
            <tr>
              <Td colSpan={5} className="text-center text-muted">
                Loading…
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </Panel>
  );
}
