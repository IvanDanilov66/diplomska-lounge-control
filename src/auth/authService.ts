import { signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type { AppUser } from '../types/user';
import { parseUserProfile } from './userProfile';

export async function signIn(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password);
}

export async function logOut(): Promise<void> {
  await signOut(auth);
}

export async function loadUserProfile(
  firebaseUser: User,
): Promise<AppUser | null> {
  const snapshot = await getDoc(doc(db, 'users', firebaseUser.uid));

  return parseUserProfile(
    firebaseUser.uid,
    firebaseUser.email ?? '',
    snapshot.data(),
  );
}
