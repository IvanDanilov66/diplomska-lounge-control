import { readFileSync } from 'node:fs';
import {
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc, type Firestore } from 'firebase/firestore';
import { afterAll, beforeEach } from 'vitest';

export const ADMIN = 'admin1';
export const EMPLOYEE = 'emp1';

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;

export const env: RulesTestEnvironment = await initializeTestEnvironment({
  projectId: 'demo-lounge',
  firestore: {
    rules: readFileSync('firestore.rules', 'utf8'),
    host: '127.0.0.1',
    port: 8080,
  },
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await seed(`users/${ADMIN}`, { displayName: 'Boss', role: 'admin' });
  await seed(`users/${EMPLOYEE}`, { displayName: 'Ana', role: 'employee' });
});

// ---------- Who is asking? ----------

export function adminDb(): Firestore {
  return env.authenticatedContext(ADMIN).firestore() as unknown as Firestore;
}

export function employeeDb(): Firestore {
  return env.authenticatedContext(EMPLOYEE).firestore() as unknown as Firestore;
}

export function guestDb(): Firestore {
  return env.unauthenticatedContext().firestore() as unknown as Firestore;
}

// ---------- Test data (written with the rules switched off) ----------

export async function seed(path: string, data: Record<string, unknown>) {
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore;
    await setDoc(doc(db, path), data);
  });
}

// The rules compare business dates with UTC dates (see isOpenBusinessDate).
export function utcDateKey(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

export const todayKey = () => utcDateKey(Date.now());
export const oldKey = () => utcDateKey(Date.now() - 3 * 24 * HOUR);
