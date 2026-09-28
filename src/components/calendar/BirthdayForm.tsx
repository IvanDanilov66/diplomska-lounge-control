import { useState, type ChangeEvent, type FormEvent } from 'react';
import { serverNow } from '../../services/serverClock';
import type { Birthday, BirthdayInput } from '../../types/birthday';
import {
  calculateBirthdayPrice,
  canChangeBirthday,
  emptyBirthdayForm,
  toBirthdayFormValues,
  validateBirthday,
  type BirthdayFormValues,
} from '../../utils/birthday';
import { parseTimeInput } from '../../utils/time';
import Button from '../ui/Button';
import FormError from '../ui/FormError';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';

type BirthdayFormProps = {
  dateKey: string;
  birthday: Birthday | null;
  isAdmin: boolean;
  onSave: (input: BirthdayInput) => Promise<void>;
  onCancel: () => void;
};

export default function BirthdayForm({
  dateKey,
  birthday,
  isAdmin,
  onSave,
  onCancel,
}: BirthdayFormProps) {
  const [values, setValues] = useState(() =>
    birthday ? toBirthdayFormValues(birthday) : emptyBirthdayForm,
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const priceOverride = birthday?.priceOverride ?? null;
  const price =
    priceOverride ?? calculateBirthdayPrice(Number(values.childCount) || 0);

  function field(name: keyof BirthdayFormValues) {
    return {
      value: values[name],
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setValues((current) => ({ ...current, [name]: e.target.value })),
    };
  }

  function normaliseTime() {
    setValues((current) => ({
      ...current,
      time: parseTimeInput(current.time) ?? current.time,
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = validateBirthday(values, dateKey);
    if (typeof result === 'string') {
      setError(result);
      return;
    }
    if (!canChangeBirthday(result.startsAt, serverNow(), isAdmin)) {
      setError(
        'This time has already passed. Only an admin can book a party in the past.',
      );
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await onSave(result);
      if (!birthday) setValues(emptyBirthdayForm);
    } catch (err) {
      console.error(err);
      setError(
        'Could not save the birthday. Check the connection and try again.',
      );
    }

    setIsSaving(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 grid gap-4 rounded-lg bg-black/20 p-4 md:grid-cols-2"
    >
      <div className="flex items-center justify-between gap-4 md:col-span-2">
        <h3 className="text-lg font-semibold">
          {birthday
            ? `Edit ${birthday.childName}'s Birthday`
            : 'Add New Birthday'}
        </h3>
        {birthday && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      <Input
        placeholder="Parent Name"
        aria-label="Parent name"
        maxLength={50}
        required
        {...field('parentName')}
      />
      <Input
        type="tel"
        placeholder="Phone Number"
        aria-label="Phone number"
        maxLength={30}
        required
        {...field('phone')}
      />
      <Input
        placeholder="Child Name"
        aria-label="Child name"
        maxLength={50}
        required
        {...field('childName')}
      />
      <Input
        type="number"
        min={1}
        max={18}
        placeholder="How old will the child be?"
        aria-label="Child age"
        required
        {...field('childAge')}
      />
      <Input
        type="number"
        min={1}
        max={200}
        placeholder="Number of Children (Guests)"
        aria-label="Number of children"
        required
        {...field('childCount')}
      />
      <Input
        placeholder="Time (e.g. 930 or 14:30)"
        aria-label="Start time"
        required
        {...field('time')}
        onBlur={normaliseTime}
      />
      <Input
        placeholder="3D Present (Optional)"
        aria-label="3D present"
        maxLength={100}
        className="md:col-span-2"
        {...field('present3d')}
      />
      <Textarea
        placeholder="Description (Optional)"
        aria-label="Description"
        rows={2}
        maxLength={500}
        className="md:col-span-2"
        {...field('description')}
      />

      <div className="md:col-span-2">
        <FormError message={error} />
      </div>

      <div className="flex items-center justify-between gap-4 md:col-span-2">
        <span className="text-muted">
          Price: <strong className="text-success">{price} MKD</strong>
          {priceOverride !== null && ' (set by admin)'}
        </span>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : birthday ? 'Save Changes' : 'Add Birthday'}
        </Button>
      </div>
    </form>
  );
}
