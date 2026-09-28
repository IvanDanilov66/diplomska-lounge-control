import type { AppUser, Role } from '../types/user';

function isRole(value: unknown): value is Role {
  return value === 'admin' || value === 'employee';
}

export function parseUserProfile(
  uid: string,
  email: string,
  data: Record<string, unknown> | undefined,
): AppUser | null {
  if (!data || !isRole(data.role)) return null;

  const displayName =
    typeof data.displayName === 'string' && data.displayName.trim()
      ? data.displayName
      : email;

  return { uid, email, displayName, role: data.role };
}
