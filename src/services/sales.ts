import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { NewSale, Sale } from '../types/sale';
import { parseSale } from '../utils/parsers';

const salesRef = collection(db, 'sales');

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

export async function deleteSale(saleId: string): Promise<void> {
  await deleteDoc(doc(db, 'sales', saleId));
}
