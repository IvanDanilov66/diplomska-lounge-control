import { Plus, Trash2 } from 'lucide-react';
import type { Station, StationType } from '../../types/station';
import { formatAmount } from '../../utils/money';
import Button from '../ui/Button';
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
};

export default function StationSettings({ stations }: StationSettingsProps) {
  return (
    <Panel>
      <h2 className="mb-4 text-2xl font-semibold">Stations</h2>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="grid gap-4 rounded-lg bg-black/20 p-4 sm:grid-cols-2"
      >
        <Input placeholder="Station Name" aria-label="Station name" required />
        <Select defaultValue="PS5" aria-label="Station type">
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
          required
          className="sm:col-span-2"
        />
        <Button type="submit" className="sm:col-span-2">
          <Plus size={18} /> Create Station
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
                  aria-label={`Delete ${station.name}`}
                >
                  <Trash2 size={16} />
                </Button>
              </Td>
            </tr>
          ))}
          {stations.length === 0 && (
            <tr>
              <Td colSpan={4} className="text-center text-muted">
                No stations yet.
              </Td>
            </tr>
          )}
        </tbody>
      </Table>
    </Panel>
  );
}
