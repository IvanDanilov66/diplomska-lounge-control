import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types/product';
import type { Tab } from '../types/tab';
import {
  createProductTabItem,
  createTabItemRemovalEntry,
  getTabItemRemovalId,
  needsRemovalReason,
  parseTab,
  tabItemToSale,
} from '../utils/tab';
import { OutOfStockError } from './sales';
import { ReasonRequiredError, type TimerLog } from './stations';
import { hasReason } from '../utils/saleEdit';

const tabsRef = collection(db, 'tabs');

export function subscribeToTabs(
  onData: (tabs: Tab[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(tabsRef, orderBy('createdAt')),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) => parseTab(d.id, d.data()))
          .filter((tab) => tab !== null),
      );
    },
    onError,
  );
}

export async function createTab(
  customerName: string,
  userId: string,
): Promise<string> {
  const ref = await addDoc(tabsRef, {
    customerName,
    items: [],
    createdBy: userId,
    createdAt: Date.now(),
  });

  return ref.id;
}

export async function addProductToTab(
  tabId: string,
  product: Product,
): Promise<void> {
  const tabRef = doc(db, 'tabs', tabId);
  const productRef = doc(db, 'products', product.id);

  await runTransaction(db, async (transaction) => {
    const tabSnapshot = await transaction.get(tabRef);
    const productSnapshot = await transaction.get(productRef);

    const tab = tabSnapshot.exists()
      ? parseTab(tabSnapshot.id, tabSnapshot.data())
      : null;
    if (!tab) throw new Error('This tab no longer exists.');

    const stock = productSnapshot.data()?.stock;
    if (typeof stock !== 'number' || stock <= 0)
      throw new OutOfStockError(product.name);

    const item = createProductTabItem(product, Date.now(), crypto.randomUUID());

    transaction.update(productRef, { stock: stock - 1 });
    transaction.update(tabRef, { items: [...tab.items, item] });
  });
}

export async function removeTabItem(
  tabId: string,
  itemId: string,
  log: TimerLog | null = null,
): Promise<void> {
  const tabRef = doc(db, 'tabs', tabId);

  await runTransaction(db, async (transaction) => {
    const tabSnapshot = await transaction.get(tabRef);
    const tab = tabSnapshot.exists()
      ? parseTab(tabSnapshot.id, tabSnapshot.data())
      : null;
    if (!tab) throw new Error('This tab no longer exists.');

    const item = tab.items.find((i) => i.id === itemId);
    if (!item) return;
    if (needsRemovalReason(item) && !log) throw new ReasonRequiredError();

    const productRef = item.productId
      ? doc(db, 'products', item.productId)
      : null;
    const productSnapshot = productRef
      ? await transaction.get(productRef)
      : null;
    const stock = productSnapshot?.data()?.stock;

    if (productRef && typeof stock === 'number') {
      transaction.update(productRef, { stock: stock + 1 });
    }
    if (log && hasReason(log.reason)) {
      transaction.set(doc(db, 'auditLog', getTabItemRemovalId(tab, item)), {
        ...createTabItemRemovalEntry(tab, item, log.reason),
        userId: log.user.uid,
        userName: log.user.displayName,
        at: serverTimestamp(),
      });
    }
    transaction.update(tabRef, {
      items: tab.items.filter((i) => i.id !== itemId),
    });
  });
}

export async function deleteEmptyTab(tab: Tab): Promise<void> {
  if (tab.items.length > 0)
    throw new Error('Remove the items before deleting the tab.');

  await deleteDoc(doc(db, 'tabs', tab.id));
}

export async function checkoutTab(
  tabId: string,
  userId: string,
): Promise<void> {
  const tabRef = doc(db, 'tabs', tabId);
  const salesRef = collection(db, 'sales');

  await runTransaction(db, async (transaction) => {
    const tabSnapshot = await transaction.get(tabRef);
    const tab = tabSnapshot.exists()
      ? parseTab(tabSnapshot.id, tabSnapshot.data())
      : null;
    if (!tab) throw new Error('This tab was already closed.');

    for (const item of tab.items) {
      transaction.set(doc(salesRef), {
        ...tabItemToSale(item, tab.customerName),
        createdBy: userId,
      });
    }
    transaction.delete(tabRef);
  });
}
