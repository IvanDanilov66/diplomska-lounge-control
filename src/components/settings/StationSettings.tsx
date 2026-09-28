import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { useState, type DragEvent, type FormEvent } from 'react';
import {
  addStation,
  deleteStation,
  reorderStations,
} from '../../services/stations';
import type { Station, StationType } from '../../types/station';
import { formatAmount } from '../../utils/money';
import {
  getNextOrder,
  getOrderChanges,
  moveStation,
} from '../../utils/station';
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
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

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

  function handleDragStart(e: DragEvent<HTMLTableRowElement>, id: string) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    setDraggedId(id);
  }

  function handleDragOver(e: DragEvent<HTMLTableRowElement>, id: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setOverId(id);
  }

  function handleDragEnd() {
    setDraggedId(null);
    setOverId(null);
  }

  async function handleDrop(
    e: DragEvent<HTMLTableRowElement>,
    targetId: string,
  ) {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    handleDragEnd();

    const changes = getOrderChanges(moveStation(stations, id, targetId));
    if (changes.length === 0) return;

    setError('');
    try {
      await reorderStations(changes);
    } catch (err) {
      console.error(err);
      setError('Could not save the new order.');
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
            <Th>
              <span className="sr-only">Drag to reorder</span>
            </Th>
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
            <tr
              key={station.id}
              draggable
              onDragStart={(e) => handleDragStart(e, station.id)}
              onDragOver={(e) => handleDragOver(e, station.id)}
              onDragLeave={() => setOverId(null)}
              onDrop={(e) => handleDrop(e, station.id)}
              onDragEnd={handleDragEnd}
              className={`cursor-grab transition-colors ${draggedId === station.id ? 'opacity-40' : ''} ${overId === station.id && draggedId !== station.id ? 'bg-accent/15' : ''}`}
            >
              <Td className="w-8 text-muted">
                <GripVertical size={18} aria-hidden />
              </Td>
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
              <Td colSpan={5} className="text-center text-muted">
                No stations yet.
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
      {stations.length > 1 && (
        <p className="mt-2 text-sm text-muted">
          Drag a row with the mouse to change the order of the station cards.
        </p>
      )}
    </Panel>
  );
}
