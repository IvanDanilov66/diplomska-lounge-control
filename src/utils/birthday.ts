const BASE_PRICE = 8500;
const INCLUDED_CHILDREN = 25;
const PRICE_PER_EXTRA_CHILD = 350;

export function calculateBirthdayPrice(childCount: number): number {
  const extraChildren = Math.max(0, childCount - INCLUDED_CHILDREN);

  return BASE_PRICE + extraChildren * PRICE_PER_EXTRA_CHILD;
}
