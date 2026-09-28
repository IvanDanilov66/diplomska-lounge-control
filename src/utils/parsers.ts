import type { Birthday, BirthdayDrink } from '../types/birthday';
import type { Product } from '../types/product';
import type { Sale, SaleCategory, SaleSource } from '../types/sale';
import type { Station, StationType } from '../types/station';
import { toMillis } from './audit';
import { parseSession } from './timer';

type DocumentData = Record<string, unknown>;

const saleCategories: readonly string[] = [
  'PS5',
  'VR',
  'PC',
  'products',
  'birthday',
  'other',
];
const saleSources: readonly string[] = [
  'timer',
  'tab',
  'direct',
  'manual',
  'birthday',
];

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isStationType(value: unknown): value is StationType {
  return value === 'PS5' || value === 'VR' || value === 'PC';
}

function isSaleCategory(value: unknown): value is SaleCategory {
  return typeof value === 'string' && saleCategories.includes(value);
}

function isSaleSource(value: unknown): value is SaleSource {
  return typeof value === 'string' && saleSources.includes(value);
}

function toStringOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function toText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

export function parseProduct(id: string, data: DocumentData): Product | null {
  if (!isNonEmptyString(data.name) || !isValidAmount(data.price)) return null;

  return {
    id,
    name: data.name,
    price: data.price,
    stock: typeof data.stock === 'number' ? data.stock : 0,
  };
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
    session: parseSession(data.session),
  };
}

export function parseSale(id: string, data: DocumentData): Sale | null {
  if (
    typeof data.businessDate !== 'string' ||
    !isNonEmptyString(data.label) ||
    !isSaleCategory(data.category) ||
    !isSaleSource(data.source) ||
    !isValidAmount(data.amount) ||
    typeof data.startedAt !== 'number' ||
    typeof data.endedAt !== 'number'
  ) {
    return null;
  }

  return {
    id,
    businessDate: data.businessDate,
    label: data.label,
    category: data.category,
    source: data.source,
    amount: data.amount,
    durationMinutes:
      typeof data.durationMinutes === 'number' ? data.durationMinutes : 0,
    startedAt: data.startedAt,
    endedAt: data.endedAt,
    stationId: toStringOrNull(data.stationId),
    productId: toStringOrNull(data.productId),
    customerName: toStringOrNull(data.customerName),
  };
}

export function parseBirthday(id: string, data: DocumentData): Birthday | null {
  if (
    typeof data.startsAt !== 'number' ||
    !isNonEmptyString(data.parentName) ||
    !isNonEmptyString(data.childName) ||
    !isPositiveInteger(data.childAge) ||
    !isPositiveInteger(data.childCount)
  ) {
    return null;
  }

  return {
    id,
    startsAt: data.startsAt,
    parentName: data.parentName,
    phone: toText(data.phone),
    childName: data.childName,
    childAge: data.childAge,
    childCount: data.childCount,
    present3d: toText(data.present3d),
    description: toText(data.description),
    priceOverride: isValidAmount(data.priceOverride)
      ? data.priceOverride
      : null,
    createdBy: toText(data.createdBy),
  };
}

export function parseBirthdayDrink(
  id: string,
  data: DocumentData,
): BirthdayDrink | null {
  const at = toMillis(data.at);

  if (
    !isNonEmptyString(data.productId) ||
    !isNonEmptyString(data.label) ||
    !isValidAmount(data.price) ||
    at === null
  ) {
    return null;
  }

  return {
    id,
    productId: data.productId,
    label: data.label,
    price: data.price,
    createdBy: toText(data.createdBy),
    at,
  };
}
