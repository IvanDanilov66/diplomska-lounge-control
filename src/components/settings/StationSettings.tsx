import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { addStation, deleteStation } from '../../services/stations';
import type { Station, StationType } from '../../types/station';
import { formatAmount } from '../../utils/money';
import { getNextOrder } from '../../utils/station';
import Button from '../ui/Button';
import FormError from '../ui/FormError';
import Input from '../ui/Input';
import Panel from '../ui/Panel';
import Select from '../ui/Select';
import { Table, Td, Th } from '../ui/Table';

const stationTypes: { value: StationType; label: string }[] = [
  { value: 'PS5', label: 'PlayStation 5' },
  { value: 'VR', label: 'Virtual Reality' },
  { value: 'PC', label: 'PC' },
];

type StationSettingsProps = {
  stations: Station[];
  isLoading: boolean;
};

export default function StationSettings({
  stations,
  isLoading,
}: StationSettingsProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<StationType>('PS5');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    const pricePerMinute = Number(price);

    if (
      !trimmedName ||
      !Number.isFinite(pricePerMinute) ||
      pricePerMinute < 0
    ) {
      setError('Enter a name and a price per minute of 0 or more.');
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await addStation({
        name: trimmedName,
        type,
        pricePerMinute,
        order: getNextOrder(stations),
      });
      setName('');
      setPrice('');
    } catch (err) {
      console.error(err);
      setError('Could not save the station. Only admins can change stations.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(station: Station) {
    if (
      !window.confirm(
        `Delete ${station.name}? Its past sales stay in the revenue.`,
      )
    )
      return;

    try {
      await deleteStation(station.id);
    } catch (err) {
      console.error(err);
      setError(`Could not delete ${station.name}.`);
    }
  }

  return (
    <Panel>
      <h2 className="mb-4 text-2xl font-semibold">Stations</h2>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-lg bg-black/20 p-4 sm:grid-cols-2"
      >
        <Input
          placeholder="Station Name"
          aria-label="Station name"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Select
          value={type}
          onChange={(e) => setType(e.target.value as StationType)}
          aria-label="Station type"
        >
          {stationTypes.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Input
          type="number"
          min={0}
          step={0.1}
          placeholder="Price per Minute (MKD)"
          aria-label="Price per minute in MKD"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          className="sm:col-span-2"
        />
        <div className="sm:col-span-2">
          <FormError message={error} />
        </div>
        <Button type="submit" className="sm:col-span-2" disabled={isSaving}>
          <Plus size={18} /> {isSaving ? 'Saving…' : 'Create Station'}
        </Button>
      </form>

      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Type</Th>
            <Th>Price / min</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {stations.map((station) => (
            <tr key={station.id}>
              <Td className="font-semibold">{station.name}</Td>
              <Td>{station.type}</Td>
              <Td>{formatAmount(station.pricePerMinute)} MKD</Td>
              <Td className="text-right">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(station)}
                  aria-label={`Delete ${station.name}`}
                >
                  <Trash2 size={16} />
                </Button>
              </Td>
            </tr>
          ))}
          {!isLoading && stations.length === 0 && (
            <tr>
              <Td colSpan={4} className="text-center text-muted">
                No stations yet.
              </Td>
            </tr>
          )}
          {isLoading && (
            <tr>
              <Td colSpan={4} className="text-center text-muted">
                Loading…
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </Panel>
  );
}
