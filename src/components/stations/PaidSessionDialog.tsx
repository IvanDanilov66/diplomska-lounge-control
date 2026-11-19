import { useState, type FormEvent } from 'react';
import Button from '../ui/Button';
import Dialog from '../ui/Dialog';
import FormError from '../ui/FormError';
import Input from '../ui/Input';

type PaidSessionDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  amount: number;
};

export default function PaidSessionDialog({
  open,
  onClose,
  onConfirm,
  amount,
}: PaidSessionDialogProps) {
  const [amountGiven, setAmountGiven] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const given = Number(amountGiven);
  const change = Number.isFinite(given) && given > 0 ? Math.max(0, given - amount) : 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!Number.isFinite(given) || given <= 0) {
      setError('Enter the amount the customer gave.');
      return;
    }
    if (given < amount) {
      setError('The amount given cannot be below the price to pay.');
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await onConfirm();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Could not save. Check the connection and try again.');
      setIsSaving(false);
    }
  }

  return (
    <Dialog open={open} title="Payment" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-muted">
          Enter the money the customer gave and the change to return.
        </p>

        <p className="text-muted">
          Amount to charge: <strong>{amount} MKD</strong>
        </p>

        <label className="flex flex-col gap-1 text-sm text-muted">
          Amount given (MKD)
          <Input
            type="number"
            min={0}
            step="0.01"
            value={amountGiven}
            onChange={(e) => setAmountGiven(e.target.value)}
          />
        </label>

        <p className="text-muted">
          Change: <strong>{change} MKD</strong>
        </p>

        <FormError message={error} />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving OK' : 'OK'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
