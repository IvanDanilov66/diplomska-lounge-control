const messages: Record<string, string> = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/user-disabled': 'This account has been disabled. Ask the admin.',
  'auth/too-many-requests':
    'Too many failed attempts. Wait a few minutes and try again.',
  'auth/network-request-failed':
    'No internet connection. Check the network and try again.',
};

export function getAuthErrorMessage(code: string): string {
  return messages[code] ?? 'Could not sign in. Please try again.';
}
