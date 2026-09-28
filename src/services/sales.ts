import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { NewSale, Sale } from '../types/sale';
import { parseSale } from '../utils/parsers';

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

export async function deleteSale(sale: Sale): Promise<void> {
  const saleRef = doc(db, 'sales', sale.id);

  await runTransaction(db, async (transaction) => {
    if (sale.productId) {
      const productRef = doc(db, 'products', sale.productId);
      const product = await transaction.get(productRef);
      const stock = product.data()?.stock;

      if (typeof stock === 'number') {
        transaction.update(productRef, { stock: stock + 1 });
      }
    }

    transaction.delete(saleRef);
  });
}
