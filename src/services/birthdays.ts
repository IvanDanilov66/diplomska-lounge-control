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
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Birthday, BirthdayDrink, BirthdayInput } from '../types/birthday';
import type { Product } from '../types/product';
import { parseBirthday, parseBirthdayDrink } from '../utils/parsers';
import { OutOfStockError } from './sales';

const birthdaysRef = collection(db, 'birthdays');

export function subscribeToBirthdays(
  start: number,
  end: number,
  onData: (birthdays: Birthday[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(
      birthdaysRef,
      where('startsAt', '>=', start),
      where('startsAt', '<', end),
      orderBy('startsAt'),
    ),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) => parseBirthday(d.id, d.data()))
          .filter((birthday) => birthday !== null),
      );
    },
    onError,
  );
}

export function subscribeToBirthday(
  birthdayId: string,
  onData: (birthdays: Birthday[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    doc(db, 'birthdays', birthdayId),
    (snapshot) => {
      const birthday = snapshot.exists()
        ? parseBirthday(snapshot.id, snapshot.data())
        : null;
      onData(birthday ? [birthday] : []);
    },
    onError,
  );
}

export async function addBirthday(
  birthday: BirthdayInput,
  userId: string,
): Promise<void> {
  await addDoc(birthdaysRef, {
    ...birthday,
    priceOverride: null,
    createdBy: userId,
  });
}

export async function updateBirthday(
  birthdayId: string,
  birthday: BirthdayInput,
): Promise<void> {
  await updateDoc(doc(db, 'birthdays', birthdayId), birthday);
}

export async function deleteBirthday(birthdayId: string): Promise<void> {
  await deleteDoc(doc(db, 'birthdays', birthdayId));
}

export async function setBirthdayPrice(
  birthdayId: string,
  priceOverride: number | null,
): Promise<void> {
  await updateDoc(doc(db, 'birthdays', birthdayId), { priceOverride });
}

// ---------- Free drinks during a party ----------

function drinksRef(birthdayId: string) {
  return collection(db, 'birthdays', birthdayId, 'drinks');
}

export function subscribeToBirthdayDrinks(
  birthdayId: string,
  onData: (drinks: BirthdayDrink[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(drinksRef(birthdayId), orderBy('at')),
    (snapshot) => {
      onData(
        snapshot.docs
          .map((d) =>
            parseBirthdayDrink(d.id, d.data({ serverTimestamps: 'estimate' })),
          )
          .filter((drink) => drink !== null),
      );
    },
    onError,
  );
}

export async function addBirthdayDrink(
  birthdayId: string,
  product: Product,
  userId: string,
): Promise<void> {
  const productRef = doc(db, 'products', product.id);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(productRef);
    const current = snapshot.data();

    if (!current || typeof current.stock !== 'number' || current.stock <= 0) {
      throw new OutOfStockError(product.name);
    }

    transaction.update(productRef, { stock: current.stock - 1 });
    transaction.set(doc(drinksRef(birthdayId)), {
      productId: product.id,
      label: current.name,
      price: current.price,
      createdBy: userId,
      at: serverTimestamp(),
    });
  });
}

export async function removeBirthdayDrink(
  birthdayId: string,
  drink: BirthdayDrink,
): Promise<void> {
  const productRef = doc(db, 'products', drink.productId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(productRef);
    const stock = snapshot.data()?.stock;

    if (typeof stock !== 'number') {
      throw new Error('This drink no longer exists in the products.');
    }

    transaction.update(productRef, { stock: stock + 1 });
    transaction.delete(doc(drinksRef(birthdayId), drink.id));
  });
}
