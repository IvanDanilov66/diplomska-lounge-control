import { useState } from 'react';
import { calculateBirthdayPrice } from '../../utils/birthday';
import { parseTimeInput } from '../../utils/time';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';

export default function BirthdayForm() {
  const [time, setTime] = useState('');
  const [childCount, setChildCount] = useState('');

  const price = calculateBirthdayPrice(Number(childCount) || 0);

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="mb-6 grid gap-4 rounded-lg bg-black/20 p-4 md:grid-cols-2"
    >
      <h3 className="text-lg font-semibold md:col-span-2">Add New Birthday</h3>

      <Input placeholder="Parent Name" aria-label="Parent name" required />
      <Input
        type="tel"
        placeholder="Phone Number (Optional)"
        aria-label="Phone number"
      />
      <Input placeholder="Child Name" aria-label="Child name" required />
      <Input
        type="number"
        min={1}
        placeholder="How old will the child be?"
        aria-label="Child age"
        required
      />
      <Input
        type="number"
        min={1}
        placeholder="Number of Children (Guests)"
        aria-label="Number of children"
        value={childCount}
        onChange={(e) => setChildCount(e.target.value)}
        required
      />
      <Input
        placeholder="Time (e.g. 930 or 14:30)"
        aria-label="Start time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        onBlur={() => setTime(parseTimeInput(time) ?? '')}
        required
      />
      <Input
        placeholder="3D Present (Optional)"
        aria-label="3D present"
        className="md:col-span-2"
      />
      <Textarea
        placeholder="Description (Optional)"
        aria-label="Description"
        rows={2}
        className="md:col-span-2"
      />

      <div className="flex items-center justify-between gap-4 md:col-span-2">
        <span className="text-muted">
          Price: <strong className="text-success">{price} MKD</strong>
        </span>
        <Button type="submit">Add Birthday</Button>
      </div>
    </form>
  );
}
