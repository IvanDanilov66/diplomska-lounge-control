import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Birthday, BirthdayInput } from '../types/birthday';
import { parseBirthday } from '../utils/parsers';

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
