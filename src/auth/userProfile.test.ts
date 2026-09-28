import { describe, expect, it } from 'vitest';
import { parseUserProfile } from './userProfile';

describe('parseUserProfile', () => {
  it('reads an admin profile', () => {
    expect(
      parseUserProfile('u1', 'ivan@example.com', {
        displayName: 'Ivan',
        role: 'admin',
      }),
    ).toEqual({
      uid: 'u1',
      email: 'ivan@example.com',
      displayName: 'Ivan',
      role: 'admin',
    });
  });

  it('reads an employee profile', () => {
    expect(
      parseUserProfile('u2', 'ana@example.com', {
        displayName: 'Ana',
        role: 'employee',
      })?.role,
    ).toBe('employee');
  });

  it('uses the email when the name is missing or empty', () => {
    expect(
      parseUserProfile('u1', 'ivan@example.com', { role: 'admin' })
        ?.displayName,
    ).toBe('ivan@example.com');
    expect(
      parseUserProfile('u1', 'ivan@example.com', {
        displayName: '  ',
        role: 'admin',
      })?.displayName,
    ).toBe('ivan@example.com');
  });

  it('gives no profile when the document does not exist', () => {
    expect(parseUserProfile('u1', 'ivan@example.com', undefined)).toBeNull();
  });

  it.each([undefined, '', 'Admin', 'owner', 1])(
    'gives no profile for role %s',
    (role) => {
      expect(
        parseUserProfile('u1', 'ivan@example.com', {
          displayName: 'Ivan',
          role,
        }),
      ).toBeNull();
    },
  );
});
