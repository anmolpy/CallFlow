import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, CodeXml, Menu, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../site.css';

function Brand() {
  return (
    <Link to="/#top" className="inline-flex items-center gap-2 text-[25px] font-bold tracking-[-.06em]">
      <img src="/callflow.svg" alt="" width="37" height="37" />
      CallFlow
    </Link>
  );
}

export function DemoButton({ compact = false }: { compact?: boolean }) {
  const { enterDemoMode, isAuthenticated, isDemoMode, isInitializing } = useAuth();
  const navigate = useNavigate();

  function openDashboard() {
    if (!isAuthenticated) enterDemoMode();
    navigate('/dashboard');
  }

  return (
    <button
      className={`site-button primary ${compact ? 'compact' : ''}`}
      onClick={openDashboard}
      disabled={isInitializing}
    >
      {isAuthenticated ? (isDemoMode ? 'Resume demo' : 'Dashboard') : (compact ? 'Try demo' : 'Try interactive demo')}
      <ArrowRight size={compact ? 17 : 19} aria-hidden="true" />
    </button>
  );
}

export function SiteLayout() {
  const { isAuthenticated } = useAuth();
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
    const title = pathname === '/developers' ? 'Developers' : pathname === '/showcase' ? '3D phone showcase' : '';
    document.title = title ? `${title} | CallFlow` : 'CallFlow';
    return () => { document.title = 'CallFlow'; };
  }, [pathname, hash]);

  return (
    <div id="top" className="site">
      <header
        className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <div className="site-width flex h-[72px] items-center justify-between gap-3">
          <Brand />
          <button
            ref={toggle}
            className="order-last rounded-lg p-2 hover:bg-slate-100 md:hidden"
            aria-expanded={open}
            aria-controls="site-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav
            id="site-navigation"
            aria-label="Primary navigation"
            className={`site-nav ${open ? 'flex' : 'hidden'} md:flex`}
            onClick={() => setOpen(false)}
          >
            <Link to="/#features">Features</Link>
            <Link to="/#walkthrough">Walkthrough</Link>
            <Link to="/#faq">FAQ</Link>
            <NavLink to="/developers" className="inline-flex items-center gap-1.5">
              <CodeXml size={17} aria-hidden="true" /> Developers
            </NavLink>
            {!isAuthenticated && <Link to="/login" className="md:hidden">Sign in</Link>}
          </nav>
          <div className="ml-auto flex items-center gap-5 md:ml-0 lg:gap-7">
            {!isAuthenticated && (
              <Link to="/login" className="hidden text-[15px] font-semibold hover:text-brand-600 md:block">
                Sign in
              </Link>
            )}
            <DemoButton compact />
          </div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="border-t border-slate-200">
        <div className="site-width flex flex-wrap items-center justify-between gap-6 py-10">
          <Brand />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-4 text-sm font-medium text-slate-600">
            <Link to="/developers">Developers</Link>
            <Link to="/showcase">3D phone showcase</Link>
            <Link to="#top" className="inline-flex items-center gap-1">Back to top <ArrowUp size={16} /></Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
