import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { Station } from '../../types/station';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';

type ManualSaleFormProps = {
  stations: Station[];
};

export default function ManualSaleForm({ stations }: ManualSaleFormProps) {
  const [stationId, setStationId] = useState('');

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="mb-4 flex flex-wrap gap-2 rounded-lg bg-black/20 p-2"
    >
      <Select
        value={stationId}
        onChange={(e) => setStationId(e.target.value)}
        aria-label="Station or custom item"
        className="flex-[1_1_140px]"
      >
        <option value="">-- Custom Item --</option>
        {stations.map((station) => (
          <option key={station.id} value={station.id}>
            {station.name}
          </option>
        ))}
      </Select>

      {stationId === '' && (
        <Input
          placeholder="Item name"
          aria-label="Item name"
          className="flex-[2_1_140px]"
        />
      )}

      <Input
        type="time"
        aria-label="Time (optional)"
        title="Optional specific time"
        className="flex-[1_1_110px]"
      />
      <Input
        type="number"
        placeholder="Minutes"
        aria-label="Minutes"
        className="flex-[1_1_90px]"
      />
      <Input
        type="number"
        placeholder="Price (MKD)"
        aria-label="Price in MKD"
        className="flex-[1_1_110px]"
      />

      <Button type="submit" className="flex-none">
        <Plus size={16} /> Add
      </Button>
    </form>
  );
}
