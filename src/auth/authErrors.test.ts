import { describe, expect, it } from 'vitest';
import { getAuthErrorMessage } from './authErrors';

describe('getAuthErrorMessage', () => {
  it('explains a wrong email or password', () => {
    expect(getAuthErrorMessage('auth/invalid-credential')).toBe(
      'Wrong email or password.',
    );
  });

  it('explains too many attempts', () => {
    expect(getAuthErrorMessage('auth/too-many-requests')).toContain(
      'Too many failed attempts',
    );
  });

  it('falls back to a general message for unknown codes', () => {
    expect(getAuthErrorMessage('auth/something-new')).toBe(
      'Could not sign in. Please try again.',
    );
  });
});
