import { useState, type FormEvent } from 'react';
import type { Sale } from '../../types/sale';
import { formatAmount } from '../../utils/money';
import { validateReason } from '../../utils/saleEdit';
import Button from '../ui/Button';
import Dialog from '../ui/Dialog';
import FormError from '../ui/FormError';
import Textarea from '../ui/Textarea';

type DeleteSaleDialogProps = {
  sale: Sale | null;
  reasonRequired: boolean;
  onClose: () => void;
  onDelete: (sale: Sale, reason: string) => Promise<void>;
};

export default function DeleteSaleDialog({
  sale,
  reasonRequired,
  onClose,
  onDelete,
}: DeleteSaleDialogProps) {
  return (
    <Dialog open={sale !== null} title="Delete sale" onClose={onClose}>
      {sale && (
        <DeleteSaleForm
          sale={sale}
          reasonRequired={reasonRequired}
          onClose={onClose}
          onDelete={onDelete}
        />
      )}
    </Dialog>
  );
}

type DeleteSaleFormProps = {
  sale: Sale;
  reasonRequired: boolean;
  onClose: () => void;
  onDelete: (sale: Sale, reason: string) => Promise<void>;
};

function DeleteSaleForm({
  sale,
  reasonRequired,
  onClose,
  onDelete,
}: DeleteSaleFormProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const reasonError = validateReason(reason, reasonRequired);
    if (reasonError) {
      setError(reasonError);
      return;
    }

    setError('');
    setIsDeleting(true);

    try {
      await onDelete(sale, reason.trim());
      onClose();
    } catch (err) {
      console.error(err);
      setError(
        'Could not delete the sale. Check the connection and try again.',
      );
      setIsDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-muted">
        Delete <strong className="text-fg">{sale.label}</strong> (
        {formatAmount(sale.amount)} MKD) from the revenue?
        {sale.productId && ' It goes back into stock.'}
      </p>

      <label className="flex flex-col gap-1 text-sm text-muted">
        Reason {reasonRequired ? '(required)' : '(optional)'}
        <Textarea
          rows={3}
          maxLength={300}
          placeholder="e.g. Entered twice by mistake"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </label>

      <FormError message={error} />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" disabled={isDeleting}>
          {isDeleting ? 'Deleting…' : 'Delete'}
        </Button>
      </div>
    </form>
  );
}
