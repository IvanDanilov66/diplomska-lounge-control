import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types/product';
import { parseProduct } from '../utils/parsers';

const productsRef = collection(db, 'products');

export function subscribeToProducts(
  onData: (products: Product[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(productsRef, orderBy('name')),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) => parseProduct(d.id, d.data()))
          .filter((product) => product !== null),
      );
    },
    onError,
  );
}

export async function addProduct(
  name: string,
  price: number,
  stock: number,
): Promise<void> {
  await addDoc(productsRef, { name, price, stock });
}

export async function changeStock(
  productId: string,
  amount: number,
): Promise<void> {
  await updateDoc(doc(db, 'products', productId), { stock: increment(amount) });
}

export async function deleteProduct(productId: string): Promise<void> {
  await deleteDoc(doc(db, 'products', productId));
}
