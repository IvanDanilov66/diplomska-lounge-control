import type { Product } from '../types/product';
import type { NewSale } from '../types/sale';
import type { Station } from '../types/station';
import { getBusinessDate, parseDateKey } from './date';

export function getSaleTimestamp(
  businessDate: string,
  time: string,
  now: Date,
): number {
  const day = parseDateKey(businessDate);
  if (!day) return now.getTime();

  if (!time) {
    if (getBusinessDate(now) === businessDate) return now.getTime();

    day.setHours(12, 0, 0, 0);
    return day.getTime();
  }

  const [hours, minutes] = time.split(':').map(Number);
  day.setHours(hours, minutes, 0, 0);

  if (getBusinessDate(day) !== businessDate) {
    day.setDate(day.getDate() + 1);
  }

  return day.getTime();
}

export function createDirectSale(product: Product, at: number): NewSale {
  return {
    businessDate: getBusinessDate(new Date(at)),
    label: product.name,
    category: 'products',
    source: 'direct',
    amount: product.price,
    durationMinutes: 0,
    startedAt: at,
    endedAt: at,
    stationId: null,
    productId: product.id,
    customerName: null,
  };
}

type ManualSaleInput = {
  station: Station | null;
  itemName: string;
  minutes: number;
  amount: number;
  at: number;
};

export function createManualSale({
  station,
  itemName,
  minutes,
  amount,
  at,
}: ManualSaleInput): NewSale {
  return {
    businessDate: getBusinessDate(new Date(at)),
    label: station ? `${station.name} - ${minutes}m` : itemName,
    category: station ? station.type : 'other',
    source: 'manual',
    amount,
    durationMinutes: minutes,
    startedAt: at,
    endedAt: at + minutes * 60 * 1000,
    stationId: station ? station.id : null,
    productId: null,
    customerName: null,
  };
}
