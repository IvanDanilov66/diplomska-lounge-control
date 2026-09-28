import { useState, type FormEvent } from 'react';
import { validateReason } from '../../utils/saleEdit';
import Button from './Button';
import Dialog from './Dialog';
import FormError from './FormError';
import Textarea from './Textarea';

export type ReasonRequest = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: (reason: string) => Promise<void>;
};

type ReasonDialogProps = {
  request: ReasonRequest | null;
  reasonRequired: boolean;
  onClose: () => void;
};

export default function ReasonDialog({
  request,
  reasonRequired,
  onClose,
}: ReasonDialogProps) {
  return (
    <Dialog
      open={request !== null}
      title={request?.title ?? ''}
      onClose={onClose}
    >
      {request && (
        <ReasonForm
          request={request}
          reasonRequired={reasonRequired}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

type ReasonFormProps = {
  request: ReasonRequest;
  reasonRequired: boolean;
  onClose: () => void;
};

function ReasonForm({ request, reasonRequired, onClose }: ReasonFormProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const reasonError = validateReason(reason, reasonRequired);
    if (reasonError) {
      setError(reasonError);
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      await request.onConfirm(reason.trim());
      onClose();
    } catch (err) {
      console.error(err);
      setError('Could not save. Check the connection and try again.');
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-muted">{request.message}</p>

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
        <Button type="submit" variant="danger" disabled={isSaving}>
          {isSaving ? 'Saving…' : request.confirmLabel}
        </Button>
      </div>
    </form>
  );
}
