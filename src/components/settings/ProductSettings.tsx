import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { addProduct, deleteProduct } from '../../services/products';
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

export default function ProductSettings({
  products,
  isLoading,
}: ProductSettingsProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    const priceValue = Number(price);

    if (!trimmedName || !Number.isFinite(priceValue) || priceValue < 0) {
      setError('Enter a name and a price of 0 or more.');
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await addProduct(trimmedName, priceValue);
      setName('');
      setPrice('');
    } catch (err) {
      console.error(err);
      setError('Could not save the product. Only admins can change products.');
    } finally {
      setIsSaving(false);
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
        className="grid gap-4 rounded-lg bg-black/20 p-4 sm:grid-cols-2"
      >
        <Input
          placeholder="Product Name"
          aria-label="Product name"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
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
        <div className="sm:col-span-2">
          <FormError message={error} />
        </div>
        <Button type="submit" className="sm:col-span-2" disabled={isSaving}>
          <Plus size={18} /> {isSaving ? 'Saving…' : 'Add Product'}
        </Button>
      </form>

      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Price</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <Td className="font-semibold">{product.name}</Td>
              <Td>{formatAmount(product.price)} MKD</Td>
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
              <Td colSpan={3} className="text-center text-muted">
                No products yet.
              </Td>
            </tr>
          )}
          {isLoading && (
            <tr>
              <Td colSpan={3} className="text-center text-muted">
                Loading…
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </Panel>
  );
}
