import { Gamepad2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Panel from '../components/ui/Panel';

export default function LoginPage() {
  const navigate = useNavigate();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    navigate('/');
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
      <Panel className="w-full max-w-sm p-12 text-center">
        <Gamepad2 size={48} className="mx-auto mb-4 text-accent" />
        <h2 className="mb-2 text-2xl font-semibold">Lounge Control</h2>
        <p className="mb-8 text-muted">Sign in to access the dashboard.</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input type="email" placeholder="Email" autoComplete="username" />
          <Input
            type="password"
            placeholder="Password"
            autoComplete="current-password"
          />
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>
      </Panel>
    </div>
  );
}
