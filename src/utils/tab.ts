import type { TimerAuditAction } from '../types/audit';
import type { Product } from '../types/product';
import type { NewSale, SaleCategory } from '../types/sale';
import type { Tab, TabItem } from '../types/tab';
import { getBusinessDate } from './date';

type DocumentData = Record<string, unknown>;

const tabItemCategories: readonly string[] = [
  'PS5',
  'VR',
  'PC',
  'products',
  'other',
];

function isTabItemCategory(value: unknown): value is SaleCategory {
  return typeof value === 'string' && tabItemCategories.includes(value);
}

function toStringOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

export function getTabTotal(tab: Tab): number {
  return tab.items.reduce((sum, item) => sum + item.price, 0);
}

export function parseTabItem(value: unknown): TabItem | null {
  if (typeof value !== 'object' || value === null) return null;

  const item = value as DocumentData;

  if (
    typeof item.id !== 'string' ||
    typeof item.label !== 'string' ||
    !isTabItemCategory(item.category) ||
    typeof item.price !== 'number' ||
    typeof item.startedAt !== 'number'
  ) {
    return null;
  }

  return {
    id: item.id,
    label: item.label,
    category: item.category,
    price: item.price,
    durationMinutes:
      typeof item.durationMinutes === 'number' ? item.durationMinutes : 0,
    stationId: toStringOrNull(item.stationId),
    productId: toStringOrNull(item.productId),
    startedAt: item.startedAt,
    endedAt: typeof item.endedAt === 'number' ? item.endedAt : item.startedAt,
  };
}

export function parseTab(id: string, data: DocumentData): Tab | null {
  if (typeof data.customerName !== 'string' || !Array.isArray(data.items))
    return null;

  return {
    id,
    customerName: data.customerName,
    items: data.items.map(parseTabItem).filter((item) => item !== null),
    createdAt: typeof data.createdAt === 'number' ? data.createdAt : 0,
  };
}

export function createProductTabItem(
  product: Product,
  at: number,
  id: string,
): TabItem {
  return {
    id,
    label: product.name,
    category: 'products',
    price: product.price,
    durationMinutes: 0,
    stationId: null,
    productId: product.id,
    startedAt: at,
    endedAt: at,
  };
}

export function tabItemToSale(item: TabItem, customerName: string): NewSale {
  return {
    businessDate: getBusinessDate(new Date(item.startedAt)),
    label: item.label,
    category: item.category,
    source: 'tab',
    amount: item.price,
    durationMinutes: item.durationMinutes,
    startedAt: item.startedAt,
    endedAt: item.endedAt,
    stationId: item.stationId,
    productId: item.productId,
    customerName,
  };
}

export function needsRemovalReason(item: TabItem): boolean {
  return item.stationId !== null;
}

export function getTabItemRemovalId(tab: Tab, item: TabItem): string {
  return `${tab.id}_${item.id}_removed`;
}

export function createTabItemRemovalEntry(
  tab: Tab,
  item: TabItem,
  reason: string,
) {
  const action: TimerAuditAction = 'tab-item-remove';

  return {
    action,
    saleId: `${tab.id}_${item.id}`,
    saleLabel: item.label,
    businessDate: getBusinessDate(new Date(item.startedAt)),
    before: { amount: item.price, durationMinutes: item.durationMinutes },
    after: null,
    detail: `Removed from ${tab.customerName}'s tab`,
    reason,
  };
}
