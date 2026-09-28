import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState, type ReactNode } from 'react';
import { auth } from '../lib/firebase';
import { AuthContext, type AuthState } from './AuthContext';
import { loadUserProfile } from './authService';

type AuthProviderProps = {
  children: ReactNode;
};

export default function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setAuthState({ status: 'signedOut' });
        return;
      }

      try {
        const profile = await loadUserProfile(firebaseUser);
        setAuthState(
          profile
            ? { status: 'signedIn', user: profile }
            : { status: 'noAccess' },
        );
      } catch (error) {
        console.error('Could not load the user profile', error);
        setAuthState({ status: 'noAccess' });
      }
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={authState}>{children}</AuthContext.Provider>
  );
}
