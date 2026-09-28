export type Role = 'admin' | 'employee';

export type AppUser = {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
};
