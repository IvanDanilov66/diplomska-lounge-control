import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { NewSale } from '../../types/sale';
import type { Station } from '../../types/station';
import { calculateTimePrice } from '../../utils/pricing';
import { createManualSale, getSaleTimestamp } from '../../utils/sales';
import Button from '../ui/Button';
import FormError from '../ui/FormError';
import Input from '../ui/Input';
import Select from '../ui/Select';

type ManualSaleFormProps = {
  stations: Station[];
  businessDate: string;
  onAdd: (sale: NewSale) => Promise<void>;
};

export default function ManualSaleForm({
  stations,
  businessDate,
  onAdd,
}: ManualSaleFormProps) {
  const [stationId, setStationId] = useState('');
  const [itemName, setItemName] = useState('');
  const [time, setTime] = useState('');
  const [minutes, setMinutes] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const station = stations.find((s) => s.id === stationId) ?? null;

  function suggestAmount(selected: Station | null, minutesText: string) {
    if (selected && minutesText) {
      setAmount(
        String(
          calculateTimePrice(Number(minutesText), selected.pricePerMinute),
        ),
      );
    }
  }

  function handleStationChange(newStationId: string) {
    setStationId(newStationId);
    suggestAmount(stations.find((s) => s.id === newStationId) ?? null, minutes);
  }

  function handleMinutesChange(value: string) {
    setMinutes(value);
    suggestAmount(station, value);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const minutesValue = minutes ? Number(minutes) : 0;
    const amountValue = Number(amount);

    if (!station && !itemName.trim()) {
      setError('Choose a station or type an item name.');
      return;
    }
    if (!Number.isInteger(minutesValue) || minutesValue < 0) {
      setError('Minutes must be a whole number of 0 or more.');
      return;
    }
    if (!amount || !Number.isFinite(amountValue) || amountValue < 0) {
      setError('Enter a price of 0 or more.');
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await onAdd(
        createManualSale({
          station,
          itemName: itemName.trim(),
          minutes: minutesValue,
          amount: amountValue,
          at: getSaleTimestamp(businessDate, time, new Date()),
        }),
      );
      setStationId('');
      setItemName('');
      setTime('');
      setMinutes('');
      setAmount('');
    } catch (err) {
      console.error(err);
      setError('Could not save the sale. Check the connection and try again.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-4 flex flex-wrap gap-2 rounded-lg bg-black/20 p-2"
    >
      <Select
        value={stationId}
        onChange={(e) => handleStationChange(e.target.value)}
        aria-label="Station or custom item"
        className="flex-[1_1_140px]"
      >
        <option value="">-- Custom Item --</option>
        {stations.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </Select>

      {!station && (
        <Input
          placeholder="Item name"
          aria-label="Item name"
          maxLength={100}
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          className="flex-[2_1_140px]"
        />
      )}

      <Input
        type="time"
        aria-label="Time (optional)"
        title="Optional specific time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        className="flex-[1_1_110px]"
      />
      <Input
        type="number"
        min={0}
        step={1}
        placeholder="Minutes"
        aria-label="Minutes"
        value={minutes}
        onChange={(e) => handleMinutesChange(e.target.value)}
        className="flex-[1_1_90px]"
      />
      <Input
        type="number"
        min={0}
        step={0.1}
        placeholder="Price (MKD)"
        aria-label="Price in MKD"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="flex-[1_1_110px]"
      />

      <Button type="submit" className="flex-none" disabled={isSaving}>
        <Plus size={16} /> {isSaving ? 'Saving…' : 'Add'}
      </Button>

      {error && (
        <div className="basis-full">
          <FormError message={error} />
        </div>
      )}
    </form>
  );
}
