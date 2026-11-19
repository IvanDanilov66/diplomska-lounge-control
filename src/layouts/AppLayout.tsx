import {
  BarChart3,
  Calendar,
  Gamepad2,
  History,
  LogOut,
  Settings,
  Users,
} from 'lucide-react';
import { Suspense } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { useCurrentUser } from '../auth/AuthContext';
import { logOut } from '../auth/authService';
import Button from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonClasses';
import TimerSoundProvider from '../contexts/TimerSoundProvider';

const navItems = [
  { to: '/tabs', label: 'Customer Tabs', icon: Users, adminOnly: false },
  { to: '/revenue', label: 'Daily Revenue', icon: BarChart3, adminOnly: false },
  { to: '/calendar', label: 'Calendar', icon: Calendar, adminOnly: false },
  { to: '/history', label: 'History', icon: History, adminOnly: true },
  { to: '/settings', label: 'Settings', icon: Settings, adminOnly: true },
];

export default function AppLayout() {
  const user = useCurrentUser();
  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || user.role === 'admin',
  );

  return (
    <>
      <header className="mb-8 flex items-center justify-between gap-4 max-xl:flex-col max-xl:items-stretch">
        <Link to="/" className="flex items-center gap-3 max-xl:justify-center">
          <Gamepad2 size={36} className="text-blue-400" />
          <h1 className="whitespace-nowrap bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-4xl font-extrabold text-transparent max-md:text-3xl">
            Lounge Control
          </h1>
        </Link>

        <nav className="flex flex-wrap items-center gap-4 max-xl:justify-center">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${buttonClasses('ghost')} ${isActive ? 'bg-accent/15 ring-1 ring-accent' : ''}`
              }
            >
              <Icon size={20} /> {label}
            </NavLink>
          ))}

          <span className="text-right text-sm leading-tight">
            <span className="block font-semibold">{user.displayName}</span>
            <span className="text-xs text-muted capitalize">{user.role}</span>
          </span>

          <Button
            variant="danger"
            size="icon"
            onClick={logOut}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={20} />
          </Button>
        </nav>
      </header>

      <main>
        <Suspense
          fallback={<p className="p-8 text-center text-muted">Loading…</p>}
        >
          <TimerSoundProvider>
            <Outlet />
          </TimerSoundProvider>
        </Suspense>
      </main>
    </>
  );
}
