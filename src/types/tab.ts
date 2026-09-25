export type TabItem = {
  id: string;
  label: string;
  price: number;
  durationMinutes: number;
  stationId: string | null;
  startedAt: number;
};

export type Tab = {
  id: string;
  customerName: string;
  items: TabItem[];
};
