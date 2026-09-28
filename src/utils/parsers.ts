import type { Product } from '../types/product';
import type { Station, StationType } from '../types/station';

type DocumentData = Record<string, unknown>;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isStationType(value: unknown): value is StationType {
  return value === 'PS5' || value === 'VR' || value === 'PC';
}

export function parseProduct(id: string, data: DocumentData): Product | null {
  if (!isNonEmptyString(data.name) || !isValidAmount(data.price)) return null;

  return { id, name: data.name, price: data.price };
}

export function parseStation(id: string, data: DocumentData): Station | null {
  if (
    !isNonEmptyString(data.name) ||
    !isStationType(data.type) ||
    !isValidAmount(data.pricePerMinute)
  ) {
    return null;
  }

  return {
    id,
    name: data.name,
    type: data.type,
    pricePerMinute: data.pricePerMinute,
    order: typeof data.order === 'number' ? data.order : 0,
  };
}
