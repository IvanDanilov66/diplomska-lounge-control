const ROUND_UP_TO = 10;

export function roundUpToTen(amount: number): number {
  const cleaned = Math.round(amount * 100) / 100;

  return Math.ceil(cleaned / ROUND_UP_TO) * ROUND_UP_TO;
}

export function calculateTimePrice(
  minutes: number,
  pricePerMinute: number,
): number {
  return roundUpToTen(minutes * pricePerMinute);
}
