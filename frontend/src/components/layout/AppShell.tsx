import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Headset, LayoutDashboard, LogOut, PhoneCall, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import './workspace.css';

const sections = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/calls', label: 'Calls', icon: PhoneCall },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/agents', label: 'Agents', icon: Headset },
];

export function AppShell() {
  const { user, isDemoMode, logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate(isDemoMode ? '/' : '/login', { replace: true });
  }

  return (
    <div className="workspace">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="workspace-width workspace-header">
          <Link to="/" aria-label="CallFlow, back to overview" className="flex items-center gap-2 text-[24px] font-bold tracking-[-.06em]">
            <img src="/callflow.svg" width="36" height="36" alt="" />
            CallFlow
          </Link>
          <nav aria-label="Primary navigation" className="workspace-nav">
            {sections.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to}>
                <Icon size={18} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3 sm:gap-5">
            {user && (
              <div className="flex items-center gap-2.5">
                <Avatar name={user.fullName} />
                <div className="hidden text-xs xl:block">
                  <p className="max-w-40 truncate text-sm font-semibold">{user.fullName}</p>
                  <p className="text-slate-500">{user.role === 'ADMIN' ? 'Administrator' : 'Agent'}</p>
                </div>
              </div>
            )}
            <button type="button" onClick={signOut} className="exit-button">
              <LogOut size={16} aria-hidden="true" />
              {isDemoMode ? 'Exit Demo' : 'Sign out'}
            </button>
          </div>
        </div>
      </header>
      <main className="workspace-width py-7 sm:py-9">
        <Outlet />
      </main>
      {isDemoMode && (
        <footer className="workspace-width pb-8 text-center text-sm text-slate-600">
          You’re exploring the demo. Changes to sample data reset when you reload or exit.
        </footer>
      )}
    </div>
  );
}
