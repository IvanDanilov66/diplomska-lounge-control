export type SaleCategory =
  | 'PS5'
  | 'VR'
  | 'PC'
  | 'products'
  | 'birthday'
  | 'other';

export type SaleSource = 'timer' | 'tab' | 'direct' | 'manual' | 'birthday';

export type Sale = {
  id: string;
  businessDate: string;
  label: string;
  category: SaleCategory;
  source: SaleSource;
  amount: number;
  durationMinutes: number;
  startedAt: number;
  endedAt: number;
  stationId: string | null;
  productId: string | null;
  customerName: string | null;
};

export type NewSale = Omit<Sale, 'id'>;
