import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { NewSale, Sale } from '../types/sale';
import type { AppUser } from '../types/user';
import { parseSale } from '../utils/parsers';
import { hasReason, type SaleChanges } from '../utils/saleEdit';

const salesRef = collection(db, 'sales');

export class OutOfStockError extends Error {
  constructor(productName: string) {
    super(`${productName} is out of stock.`);
    this.name = 'OutOfStockError';
  }
}

export function subscribeToSalesForDate(
  businessDate: string,
  onData: (sales: Sale[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(salesRef, where('businessDate', '==', businessDate)),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) => parseSale(d.id, d.data()))
          .filter((sale) => sale !== null),
      );
    },
    onError,
  );
}

export function subscribeToAllSales(
  onData: (sales: Sale[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(salesRef, orderBy('endedAt', 'desc')),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) => parseSale(d.id, d.data()))
          .filter((sale) => sale !== null),
      );
    },
    onError,
  );
}

export async function addSale(sale: NewSale, userId: string): Promise<void> {
  await addDoc(salesRef, { ...sale, createdBy: userId });
}

export async function sellProduct(
  sale: NewSale,
  userId: string,
): Promise<void> {
  if (!sale.productId)
    throw new Error('sellProduct needs a sale with a productId.');

  const productRef = doc(db, 'products', sale.productId);

  await runTransaction(db, async (transaction) => {
    const product = await transaction.get(productRef);
    const stock = product.data()?.stock;

    if (typeof stock !== 'number' || stock <= 0) {
      throw new OutOfStockError(sale.label);
    }

    transaction.update(productRef, { stock: stock - 1 });
    transaction.set(doc(salesRef), { ...sale, createdBy: userId });
  });
}

export async function editSale(
  sale: Sale,
  changes: SaleChanges,
  reason: string,
  editor: AppUser,
): Promise<void> {
  const saleRef = doc(db, 'sales', sale.id);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(saleRef);
    const current = snapshot.data();

    if (!current) throw new Error('This sale no longer exists.');

    const editCount =
      (typeof current.editCount === 'number' ? current.editCount : 0) + 1;

    transaction.update(saleRef, { ...changes, editCount });
    if (hasReason(reason)) {
      transaction.set(doc(db, 'auditLog', `${sale.id}_${editCount}`), {
        action: 'edit',
        saleId: sale.id,
        saleLabel: current.label,
        businessDate: current.businessDate,
        before: {
          amount: current.amount,
          durationMinutes: current.durationMinutes ?? 0,
        },
        after: changes,
        reason,
        userId: editor.uid,
        userName: editor.displayName,
        at: serverTimestamp(),
      });
    }
  });
}

export async function deleteSale(
  sale: Sale,
  reason: string,
  editor: AppUser,
): Promise<void> {
  const saleRef = doc(db, 'sales', sale.id);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(saleRef);
    const current = snapshot.data();

    if (!current) throw new Error('This sale no longer exists.');

    let productStock: number | null = null;
    const productRef = sale.productId
      ? doc(db, 'products', sale.productId)
      : null;

    if (productRef) {
      const product = await transaction.get(productRef);
      const stock = product.data()?.stock;
      productStock = typeof stock === 'number' ? stock : null;
    }

    if (productRef && productStock !== null) {
      transaction.update(productRef, { stock: productStock + 1 });
    }

    transaction.delete(saleRef);
    if (hasReason(reason)) {
      transaction.set(doc(db, 'auditLog', `${sale.id}_deleted`), {
        action: 'delete',
        saleId: sale.id,
        saleLabel: current.label,
        businessDate: current.businessDate,
        before: {
          amount: current.amount,
          durationMinutes: current.durationMinutes ?? 0,
        },
        after: null,
        reason,
        userId: editor.uid,
        userName: editor.displayName,
        at: serverTimestamp(),
      });
    }
  });
}
