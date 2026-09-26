import type { Sale, SaleCategory } from '../types/sale';

export function getSalesForDate(sales: Sale[], businessDate: string): Sale[] {
  return sales.filter((sale) => sale.businessDate === businessDate);
}

export function sumAmounts(sales: Sale[]): number {
  return sales.reduce((sum, sale) => sum + sale.amount, 0);
}

export function sumByCategory(sales: Sale[]): Record<SaleCategory, number> {
  const totals: Record<SaleCategory, number> = {
    PS5: 0,
    VR: 0,
    PC: 0,
    products: 0,
    birthday: 0,
    other: 0,
  };

  for (const sale of sales) {
    totals[sale.category] += sale.amount;
  }

  return totals;
}
