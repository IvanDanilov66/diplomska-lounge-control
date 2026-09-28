import { Navigate, Outlet } from 'react-router';
import Button from '../components/ui/Button';
import Panel from '../components/ui/Panel';
import type { Role } from '../types/user';
import { useAuth } from './AuthContext';
import { logOut } from './authService';

type ProtectedRouteProps = {
  allow?: Role[];
};

export default function ProtectedRoute({ allow }: ProtectedRouteProps) {
  const authState = useAuth();

  if (authState.status === 'loading') {
    return <p className="p-8 text-center text-muted">Loading…</p>;
  }

  if (authState.status === 'signedOut') {
    return <Navigate to="/login" replace />;
  }

  if (authState.status === 'noAccess') {
    return (
      <Panel className="mx-auto mt-16 max-w-md text-center">
        <h2 className="mb-2 text-2xl font-semibold">No access</h2>
        <p className="mb-6 text-muted">
          This account is not set up for Lounge Control yet. Ask the admin.
        </p>
        <Button variant="danger" onClick={logOut}>
          Sign out
        </Button>
      </Panel>
    );
  }

  if (allow && !allow.includes(authState.user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
