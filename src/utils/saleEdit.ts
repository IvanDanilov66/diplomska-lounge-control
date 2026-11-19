export const MIN_REASON_LENGTH = 3;
export const MAX_REASON_LENGTH = 300;

export type SaleChanges = {
  amount: number;
  durationMinutes: number;
};

export function hasReason(reason: string): boolean {
  return reason.trim().length > 0;
}

export function validateReason(
  reason: string,
  required: boolean,
): string | null {
  const trimmed = reason.trim();

  if (trimmed.length > MAX_REASON_LENGTH) {
    return `Keep the reason under ${MAX_REASON_LENGTH} characters.`;
  }
  if (required && trimmed.length < MIN_REASON_LENGTH) {
    return `Please write a reason (at least ${MIN_REASON_LENGTH} characters).`;
  }

  return null;
}

export function validateSaleEdit(
  current: SaleChanges,
  amountText: string,
  durationText: string,
  reason: string,
  reasonRequired: boolean,
): SaleChanges | string {
  const amount = Number(amountText);
  const durationMinutes = Number(durationText);

  if (!amountText.trim() || !Number.isFinite(amount) || amount < 0) {
    return 'Enter a price of 0 or more.';
  }
  if (
    !durationText.trim() ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 0
  ) {
    return 'Duration must be a whole number of minutes (0 or more).';
  }
  if (
    amount === current.amount &&
    durationMinutes === current.durationMinutes
  ) {
    return 'Nothing was changed.';
  }

  return validateReason(reason, reasonRequired) ?? { amount, durationMinutes };
}
