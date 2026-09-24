import {
  BarChart3,
  Calendar,
  Gamepad2,
  Lock,
  Settings,
  Users,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router';
import { buttonClasses } from '../components/ui/buttonClasses';

const navItems = [
  { to: '/tabs', label: 'Customer Tabs', icon: Users },
  { to: '/revenue', label: 'Daily Revenue', icon: BarChart3 },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  return (
    <>
      <header className="mb-8 flex items-center justify-between gap-4 max-xl:flex-col max-xl:items-stretch">
        <Link to="/" className="flex items-center gap-3 max-xl:justify-center">
          <Gamepad2 size={36} className="text-blue-400" />
          <h1 className="whitespace-nowrap bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-4xl font-extrabold text-transparent max-md:text-3xl">
            Lounge Control
          </h1>
        </Link>

        <nav className="flex flex-wrap gap-4 max-xl:justify-center">
          {navItems.map(({ to, label, icon: Icon }) => (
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
          <Link
            to="/login"
            className={buttonClasses('danger')}
            title="Lock screen"
            aria-label="Lock screen"
          >
            <Lock size={20} />
          </Link>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}
