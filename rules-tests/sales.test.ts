import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { beforeEach, describe, it } from 'vitest';
import {
  ADMIN,
  adminDb,
  EMPLOYEE,
  employeeDb,
  oldKey,
  seed,
  todayKey,
} from './setup.ts';

function makeSale(overrides: Record<string, unknown> = {}) {
  const now = Date.now();

  return {
    businessDate: todayKey(),
    label: 'Coca-Cola',
    category: 'products',
    source: 'manual',
    amount: 100,
    durationMinutes: 0,
    startedAt: now,
    endedAt: now,
    stationId: null,
    productId: null,
    customerName: null,
    createdBy: EMPLOYEE,
    ...overrides,
  };
}

function editSale(
  db: Firestore,
  saleId: string,
  businessDate: string,
  userId = EMPLOYEE,
) {
  const batch = writeBatch(db);
  batch.update(doc(db, `sales/${saleId}`), {
    amount: 0,
    durationMinutes: 0,
    editCount: 1,
  });
  batch.set(doc(db, `auditLog/${saleId}_1`), {
    action: 'edit',
    saleId,
    saleLabel: 'Coca-Cola',
    businessDate,
    before: { amount: 100, durationMinutes: 0 },
    after: { amount: 0, durationMinutes: 0 },
    reason: 'Regular customer',
    userId,
    userName: 'Ana',
    at: serverTimestamp(),
  });
  return batch.commit();
}

describe('sales: which days an employee may see', () => {
  beforeEach(async () => {
    await seed('sales/today1', makeSale());
    await seed('sales/old1', makeSale({ businessDate: oldKey() }));
  });

  it("lets an employee read today's sales", async () => {
    await assertSucceeds(getDoc(doc(employeeDb(), 'sales/today1')));
    await assertSucceeds(
      getDocs(
        query(
          collection(employeeDb(), 'sales'),
          where('businessDate', '==', todayKey()),
        ),
      ),
    );
  });

  it('refuses an employee who asks for an older day', async () => {
    await assertFails(getDoc(doc(employeeDb(), 'sales/old1')));
    await assertFails(
      getDocs(
        query(
          collection(employeeDb(), 'sales'),
          where('businessDate', '==', oldKey()),
        ),
      ),
    );
  });

  it('lets the admin read any day', async () => {
    await assertSucceeds(
      getDocs(
        query(
          collection(adminDb(), 'sales'),
          where('businessDate', '==', oldKey()),
        ),
      ),
    );
  });
});

describe('sales: creating', () => {
  it('lets an employee add a sale for today', async () => {
    await assertSucceeds(setDoc(doc(employeeDb(), 'sales/s1'), makeSale()));
  });

  it('refuses a manual sale on an older day from an employee', async () => {
    await assertFails(
      setDoc(
        doc(employeeDb(), 'sales/s1'),
        makeSale({ businessDate: oldKey() }),
      ),
    );
  });

  it('allows a timer sale from an older business day (a session over 02:00)', async () => {
    await assertSucceeds(
      setDoc(
        doc(employeeDb(), 'sales/s1'),
        makeSale({ businessDate: oldKey(), source: 'timer', category: 'PS5' }),
      ),
    );
  });

  it('refuses a sale in someone else’s name', async () => {
    await assertFails(
      setDoc(doc(employeeDb(), 'sales/s1'), makeSale({ createdBy: ADMIN })),
    );
  });

  it('refuses a sale with an unknown field', async () => {
    await assertFails(
      setDoc(doc(employeeDb(), 'sales/s1'), makeSale({ discount: 50 })),
    );
  });
});

describe('sales: editing and deleting need a history entry', () => {
  beforeEach(async () => {
    await seed('sales/today1', makeSale());
    await seed('sales/old1', makeSale({ businessDate: oldKey() }));
  });

  it('lets an employee edit today’s sale together with its history entry', async () => {
    await assertSucceeds(editSale(employeeDb(), 'today1', todayKey()));
  });

  it('refuses an edit without a history entry', async () => {
    const db = employeeDb();

    await assertFails(
      writeBatch(db)
        .update(doc(db, 'sales/today1'), {
          amount: 0,
          durationMinutes: 0,
          editCount: 1,
        })
        .commit(),
    );
  });

  it('refuses a history entry written in someone else’s name', async () => {
    await assertFails(editSale(employeeDb(), 'today1', todayKey(), ADMIN));
  });

  it('refuses an employee who edits an older sale', async () => {
    await assertFails(editSale(employeeDb(), 'old1', oldKey()));
  });

  it('lets an employee delete a sale together with its history entry', async () => {
    const db = employeeDb();
    const batch = writeBatch(db);
    batch.delete(doc(db, 'sales/today1'));
    batch.set(doc(db, 'auditLog/today1_deleted'), {
      action: 'delete',
      saleId: 'today1',
      saleLabel: 'Coca-Cola',
      businessDate: todayKey(),
      before: { amount: 100, durationMinutes: 0 },
      after: null,
      reason: 'Entered twice',
      userId: EMPLOYEE,
      userName: 'Ana',
      at: serverTimestamp(),
    });

    await assertSucceeds(batch.commit());
  });

  it('refuses a delete without a history entry', async () => {
    await assertFails(deleteDoc(doc(employeeDb(), 'sales/today1')));
  });

  it('lets an admin edit a sale without a history entry', async () => {
    const db = adminDb();

    await assertSucceeds(
      writeBatch(db)
        .update(doc(db, 'sales/today1'), {
          amount: 0,
          durationMinutes: 0,
          editCount: 1,
        })
        .commit(),
    );
  });

  it('lets an admin delete a sale without a history entry', async () => {
    const db = adminDb();

    await assertSucceeds(deleteDoc(doc(db, 'sales/today1')));
  });
});

describe('history (auditLog)', () => {
  beforeEach(async () => {
    await seed('auditLog/x_1', { action: 'edit', saleId: 'x' });
  });

  it('can be read only by the admin', async () => {
    await assertSucceeds(getDoc(doc(adminDb(), 'auditLog/x_1')));
    await assertFails(getDoc(doc(employeeDb(), 'auditLog/x_1')));
  });

  it('can never be changed or deleted', async () => {
    await assertFails(
      setDoc(doc(adminDb(), 'auditLog/x_1'), { action: 'edit', saleId: 'y' }),
    );
    await assertFails(deleteDoc(doc(adminDb(), 'auditLog/x_1')));
  });
});
