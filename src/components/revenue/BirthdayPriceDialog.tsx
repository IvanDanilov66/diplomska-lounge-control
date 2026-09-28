import { useState, type FormEvent } from 'react';
import type { Birthday } from '../../types/birthday';
import {
  calculateBirthdayPrice,
  getBirthdayPrice,
  validateBirthdayPrice,
} from '../../utils/birthday';
import { formatAmount } from '../../utils/money';
import Button from '../ui/Button';
import Dialog from '../ui/Dialog';
import FormError from '../ui/FormError';
import Input from '../ui/Input';

type BirthdayPriceDialogProps = {
  birthday: Birthday | null;
  onClose: () => void;
  onSave: (birthday: Birthday, price: number | null) => Promise<void>;
};

export default function BirthdayPriceDialog({
  birthday,
  onClose,
  onSave,
}: BirthdayPriceDialogProps) {
  return (
    <Dialog
      open={birthday !== null}
      title="Change birthday price"
      onClose={onClose}
    >
      {birthday && (
        <BirthdayPriceForm
          birthday={birthday}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Dialog>
  );
}

type BirthdayPriceFormProps = {
  birthday: Birthday;
  onClose: () => void;
  onSave: (birthday: Birthday, price: number | null) => Promise<void>;
};

function BirthdayPriceForm({
  birthday,
  onClose,
  onSave,
}: BirthdayPriceFormProps) {
  const [price, setPrice] = useState(String(getBirthdayPrice(birthday)));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const normalPrice = calculateBirthdayPrice(birthday.childCount);

  async function save(newPrice: number | null) {
    setError('');
    setIsSaving(true);

    try {
      await onSave(birthday, newPrice);
      onClose();
    } catch (err) {
      console.error(err);
      setError('Could not save the price. Check the connection and try again.');
      setIsSaving(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = validateBirthdayPrice(price);
    if (typeof result === 'string') {
      setError(result);
      return;
    }

    save(result === normalPrice ? null : result);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-muted">
        <strong className="text-fg">{birthday.childName}</strong> —{' '}
        {birthday.childCount} kids. Normal price: {formatAmount(normalPrice)}{' '}
        MKD.
      </p>

      <label className="flex flex-col gap-1 text-sm text-muted">
        Price (MKD)
        <Input
          type="number"
          min={0}
          step={0.1}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </label>

      <FormError message={error} />

      <div className="flex flex-wrap justify-end gap-2">
        {birthday.priceOverride !== null && (
          <Button
            type="button"
            variant="ghost"
            disabled={isSaving}
            onClick={() => save(null)}
          >
            Use normal price
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save price'}
        </Button>
      </div>
    </form>
  );
}
