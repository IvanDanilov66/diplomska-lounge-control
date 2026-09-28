import { createContext, useContext } from 'react';
import type { AppUser } from '../types/user';

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'noAccess' }
  | { status: 'signedIn'; user: AppUser };

export const AuthContext = createContext<AuthState>({ status: 'loading' });

export function useAuth(): AuthState {
  return useContext(AuthContext);
}

export function useCurrentUser(): AppUser {
  const authState = useAuth();

  if (authState.status !== 'signedIn') {
    throw new Error(
      'useCurrentUser can only be used on pages behind ProtectedRoute.',
    );
  }

  return authState.user;
}
