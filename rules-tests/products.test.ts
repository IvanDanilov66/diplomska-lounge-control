import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { addDoc, collection, doc, getDoc, updateDoc } from 'firebase/firestore';
import { beforeEach, describe, it } from 'vitest';
import { adminDb, employeeDb, EMPLOYEE, guestDb, seed } from './setup.ts';

describe('users', () => {
  it('lets a user read only their own profile', async () => {
    await assertSucceeds(getDoc(doc(employeeDb(), `users/${EMPLOYEE}`)));
    await assertFails(getDoc(doc(employeeDb(), 'users/admin1')));
  });

  it('lets nobody read profiles without logging in', async () => {
    await assertFails(getDoc(doc(guestDb(), `users/${EMPLOYEE}`)));
  });
});

describe('products', () => {
  beforeEach(async () => {
    await seed('products/cola', { name: 'Coca-Cola', price: 100, stock: 10 });
  });

  it('lets staff read products, but not guests', async () => {
    await assertSucceeds(getDoc(doc(employeeDb(), 'products/cola')));
    await assertFails(getDoc(doc(guestDb(), 'products/cola')));
  });

  it('lets only the admin add a product', async () => {
    const product = { name: 'Fanta', price: 100, stock: 24 };

    await assertSucceeds(addDoc(collection(adminDb(), 'products'), product));
    await assertFails(addDoc(collection(employeeDb(), 'products'), product));
  });

  it('rejects a product with a negative price', async () => {
    await assertFails(
      addDoc(collection(adminDb(), 'products'), {
        name: 'Fanta',
        price: -5,
        stock: 1,
      }),
    );
  });

  it('lets an employee change the stock by exactly one', async () => {
    await assertSucceeds(
      updateDoc(doc(employeeDb(), 'products/cola'), { stock: 9 }),
    );
    await assertFails(
      updateDoc(doc(employeeDb(), 'products/cola'), { stock: 7 }),
    );
  });

  it('does not let an employee change the price', async () => {
    await assertFails(
      updateDoc(doc(employeeDb(), 'products/cola'), { price: 1 }),
    );
  });

  it('never lets the stock go below zero', async () => {
    await seed('products/cola', { name: 'Coca-Cola', price: 100, stock: 0 });

    await assertFails(
      updateDoc(doc(employeeDb(), 'products/cola'), { stock: -1 }),
    );
  });
});
