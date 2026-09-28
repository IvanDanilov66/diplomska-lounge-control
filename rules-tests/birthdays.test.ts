import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { beforeEach, describe, it } from 'vitest';
import { adminDb, EMPLOYEE, employeeDb, HOUR, MINUTE, seed } from './setup.ts';

function makeBirthday(overrides: Record<string, unknown> = {}) {
  return {
    startsAt: Date.now() + HOUR,
    parentName: 'Elena',
    phone: '070 123 456',
    childName: 'Mila',
    childAge: 7,
    childCount: 20,
    present3d: '',
    description: '',
    priceOverride: null,
    createdBy: EMPLOYEE,
    ...overrides,
  };
}

describe('tabs', () => {
  const tab = {
    customerName: 'Marko',
    items: [],
    createdBy: EMPLOYEE,
    createdAt: Date.now(),
  };

  it('lets an employee open an empty tab', async () => {
    await assertSucceeds(addDoc(collection(employeeDb(), 'tabs'), tab));
  });

  it('refuses a new tab that already has items', async () => {
    await assertFails(
      addDoc(collection(employeeDb(), 'tabs'), {
        ...tab,
        items: [{ label: 'Free VR', price: 0 }],
      }),
    );
  });
});

describe('birthdays: booking', () => {
  it('lets an employee book a future party', async () => {
    await assertSucceeds(
      addDoc(collection(employeeDb(), 'birthdays'), makeBirthday()),
    );
  });

  it('refuses a party in the past from an employee, but not from the admin', async () => {
    const past = makeBirthday({ startsAt: Date.now() - HOUR });

    await assertFails(addDoc(collection(employeeDb(), 'birthdays'), past));
    await assertSucceeds(
      addDoc(collection(adminDb(), 'birthdays'), {
        ...past,
        createdBy: 'admin1',
      }),
    );
  });

  it('refuses a phone number that is too short', async () => {
    await assertFails(
      addDoc(
        collection(employeeDb(), 'birthdays'),
        makeBirthday({ phone: '123' }),
      ),
    );
  });

  it('refuses a new booking with a special price', async () => {
    await assertFails(
      addDoc(
        collection(employeeDb(), 'birthdays'),
        makeBirthday({ priceOverride: 1000 }),
      ),
    );
  });
});

describe('birthdays: changing', () => {
  beforeEach(async () => {
    await seed('birthdays/future', makeBirthday());
    await seed(
      'birthdays/started',
      makeBirthday({ startsAt: Date.now() - 10 * MINUTE }),
    );
  });

  it('lets an employee edit a party that has not started', async () => {
    await assertSucceeds(
      updateDoc(doc(employeeDb(), 'birthdays/future'), {
        description: 'Pink cake',
      }),
    );
  });

  it('refuses an employee who edits or deletes a started party', async () => {
    await assertFails(
      updateDoc(doc(employeeDb(), 'birthdays/started'), { childCount: 10 }),
    );
    await assertFails(deleteDoc(doc(employeeDb(), 'birthdays/started')));
  });

  it('lets only the admin set a special price', async () => {
    await assertFails(
      updateDoc(doc(employeeDb(), 'birthdays/future'), { priceOverride: 1 }),
    );
    await assertSucceeds(
      updateDoc(doc(adminDb(), 'birthdays/started'), { priceOverride: 7000 }),
    );
  });
});

describe('birthdays: free drinks', () => {
  function serveDrink(
    db: Firestore,
    partyId: string,
    stock: number | null,
    price = 100,
  ) {
    const batch = writeBatch(db);
    if (stock !== null) batch.update(doc(db, 'products/cola'), { stock });
    batch.set(doc(collection(db, `birthdays/${partyId}/drinks`)), {
      productId: 'cola',
      label: 'Coca-Cola',
      price,
      createdBy: EMPLOYEE,
      at: serverTimestamp(),
    });
    return batch.commit();
  }

  beforeEach(async () => {
    await seed('products/cola', { name: 'Coca-Cola', price: 100, stock: 10 });
    await seed(
      'birthdays/running',
      makeBirthday({ startsAt: Date.now() - 30 * MINUTE }),
    );
    await seed(
      'birthdays/over',
      makeBirthday({ startsAt: Date.now() - 3 * HOUR }),
    );
  });

  it('lets an employee serve a drink during the party when stock goes down by 1', async () => {
    await assertSucceeds(serveDrink(employeeDb(), 'running', 9));
  });

  it('refuses a drink that does not take anything from the stock', async () => {
    await assertFails(serveDrink(employeeDb(), 'running', null));
  });

  it('refuses a drink with a wrong price', async () => {
    await assertFails(serveDrink(employeeDb(), 'running', 9, 10));
  });

  it('refuses an employee after the 2 hours, but not the admin', async () => {
    await assertFails(serveDrink(employeeDb(), 'over', 9));

    const db = adminDb();
    await assertSucceeds(
      writeBatch(db)
        .update(doc(db, 'products/cola'), { stock: 9 })
        .set(doc(collection(db, 'birthdays/over/drinks')), {
          productId: 'cola',
          label: 'Coca-Cola',
          price: 100,
          createdBy: 'admin1',
          at: serverTimestamp(),
        })
        .commit(),
    );
  });

  it('lets an employee undo a drink only when it goes back into stock', async () => {
    await seed('birthdays/running/drinks/d1', {
      productId: 'cola',
      label: 'Coca-Cola',
      price: 100,
      createdBy: EMPLOYEE,
      at: new Date(),
    });
    const db = employeeDb();

    await assertFails(deleteDoc(doc(db, 'birthdays/running/drinks/d1')));
    await assertSucceeds(
      writeBatch(db)
        .update(doc(db, 'products/cola'), { stock: 11 })
        .delete(doc(db, 'birthdays/running/drinks/d1'))
        .commit(),
    );
  });

  it('never lets anyone change a served drink', async () => {
    await seed('birthdays/running/drinks/d1', {
      productId: 'cola',
      label: 'Coca-Cola',
      price: 100,
      createdBy: EMPLOYEE,
      at: new Date(),
    });

    await assertFails(
      setDoc(doc(adminDb(), 'birthdays/running/drinks/d1'), {
        productId: 'cola',
        label: 'Water',
        price: 60,
        createdBy: EMPLOYEE,
        at: new Date(),
      }),
    );
  });
});
