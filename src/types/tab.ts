import type { SaleCategory } from './sale';

export type TabItem = {
  id: string;
  label: string;
  category: SaleCategory;
  price: number;
  durationMinutes: number;
  stationId: string | null;
  productId: string | null;
  startedAt: number;
  endedAt: number;
};

export type Tab = {
  id: string;
  customerName: string;
  items: TabItem[];
  createdAt: number;
};
