import { useState, type FormEvent } from 'react';
import type { Sale } from '../../types/sale';
import { formatAmount } from '../../utils/money';
import { validateSaleEdit, type SaleChanges } from '../../utils/saleEdit';
import Button from '../ui/Button';
import Dialog from '../ui/Dialog';
import FormError from '../ui/FormError';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';

type EditSaleDialogProps = {
  sale: Sale | null;
  reasonRequired: boolean;
  onClose: () => void;
  onSave: (sale: Sale, changes: SaleChanges, reason: string) => Promise<void>;
};

export default function EditSaleDialog({
  sale,
  reasonRequired,
  onClose,
  onSave,
}: EditSaleDialogProps) {
  return (
    <Dialog open={sale !== null} title="Edit sale" onClose={onClose}>
      {sale && (
        <EditSaleForm
          sale={sale}
          reasonRequired={reasonRequired}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Dialog>
  );
}

type EditSaleFormProps = {
  sale: Sale;
  reasonRequired: boolean;
  onClose: () => void;
  onSave: (sale: Sale, changes: SaleChanges, reason: string) => Promise<void>;
};

function EditSaleForm({
  sale,
  reasonRequired,
  onClose,
  onSave,
}: EditSaleFormProps) {
  const [amount, setAmount] = useState(String(sale.amount));
  const [duration, setDuration] = useState(String(sale.durationMinutes));
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const hasDuration = sale.stationId !== null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const result = validateSaleEdit(
      sale,
      amount,
      duration,
      reason,
      reasonRequired,
    );
    if (typeof result === 'string') {
      setError(result);
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await onSave(sale, result, reason.trim());
      onClose();
    } catch (err) {
      console.error(err);
      setError(
        'Could not save the change. Check the connection and try again.',
      );
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-muted">
        <strong className="text-fg">{sale.label}</strong> — now{' '}
        {formatAmount(sale.amount)} MKD
        {hasDuration && `, ${sale.durationMinutes} min`}
      </p>

      <label className="flex flex-col gap-1 text-sm text-muted">
        Price (MKD)
        <Input
          type="number"
          min={0}
          step={0.1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>

      {hasDuration && (
        <label className="flex flex-col gap-1 text-sm text-muted">
          Duration (minutes)
          <Input
            type="number"
            min={0}
            step={1}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </label>
      )}

      {Number(amount) === 0 && amount.trim() !== '' && (
        <p className="text-sm text-warning">
          Giving this for free? Write why in the reason.
        </p>
      )}

      <label className="flex flex-col gap-1 text-sm text-muted">
        Reason {reasonRequired ? '(required)' : '(optional)'}
        <Textarea
          rows={3}
          maxLength={300}
          placeholder="Write your reason here"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </label>

      <FormError message={error} />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save change'}
        </Button>
      </div>
    </form>
  );
}
