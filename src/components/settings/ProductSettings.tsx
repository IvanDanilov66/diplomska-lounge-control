import { Plus, Trash2 } from 'lucide-react';
import type { Product } from '../../types/product';
import { formatAmount } from '../../utils/money';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Panel from '../ui/Panel';
import { Table, Td, Th } from '../ui/Table';

type ProductSettingsProps = {
  products: Product[];
};

export default function ProductSettings({ products }: ProductSettingsProps) {
  return (
    <Panel>
      <h2 className="mb-4 text-2xl font-semibold">Drinks & Snacks</h2>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="grid gap-4 rounded-lg bg-black/20 p-4 sm:grid-cols-2"
      >
        <Input placeholder="Product Name" aria-label="Product name" required />
        <Input
          type="number"
          min={0}
          step={0.1}
          placeholder="Price (MKD)"
          aria-label="Price in MKD"
          required
        />
        <Button type="submit" className="sm:col-span-2">
          <Plus size={18} /> Add Product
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
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 size={16} />
                </Button>
              </Td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <Td colSpan={3} className="text-center text-muted">
                No products yet.
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </Panel>
  );
}
