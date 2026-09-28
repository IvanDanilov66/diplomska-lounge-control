import { FirebaseError } from 'firebase/app';
import { Gamepad2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { getAuthErrorMessage } from '../auth/authErrors';
import { signIn } from '../auth/authService';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';

export default function LoginPage() {
  const authState = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (authState.status === 'signedIn' || authState.status === 'noAccess') {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(
        err instanceof FirebaseError
          ? getAuthErrorMessage(err.code)
          : 'Could not sign in. Please try again.',
      );
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
      <Panel className="w-full max-w-sm p-12 text-center max-sm:p-6">
        <Gamepad2 size={48} className="mx-auto mb-4 text-accent" />
        <h2 className="mb-2 text-2xl font-semibold">Lounge Control</h2>
        <p className="mb-8 text-muted">Sign in to access the dashboard.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            type="email"
            placeholder="Email"
            aria-label="Email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-danger/15 p-3 text-sm text-danger"
            >
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Panel>
    </div>
  );
}
