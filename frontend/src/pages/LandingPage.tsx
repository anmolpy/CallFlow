import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ConsolePreview } from '../landing/components/ConsolePreview';
import { DemoVideo } from '../landing/components/DemoVideo';
import { FeatureOverview } from '../landing/components/FeatureOverview';
import { TelephoneEvolutionSection } from '../landing/components/TelephoneEvolutionSection';

const GITHUB_REPO_URL = 'https://github.com/anmolpy/CallFlow';

export function LandingPage() {
  const { isAuthenticated, enterDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleTryDemo = useCallback(() => {
    enterDemoMode();
    navigate('/dashboard');
  }, [enterDemoMode, navigate]);

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      {/* Clean single-row sticky navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5 text-slate-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-white">
              <Phone className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">CallFlow</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-3 text-sm font-medium text-slate-600 md:flex lg:gap-6"
          >
            <a href="#walkthrough" className="transition-colors hover:text-slate-900">
              Walkthrough
            </a>
            <a href="#architecture" className="transition-colors hover:text-slate-900">
              Architecture
            </a>
            <a href="#benchmarks" className="transition-colors hover:text-slate-900">
              Testing
            </a>
            <a href="#api-overview" className="transition-colors hover:text-slate-900">
              API Docs
            </a>
            <a href="#evolution" className="transition-colors hover:text-slate-900">
              3D Showcase
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {isAuthenticated ? 'Dashboard' : 'Sign in'}
            </Link>
            <button
              type="button"
              onClick={handleTryDemo}
              className="inline-flex min-h-[38px] items-center rounded-md bg-brand-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Try interactive demo
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 md:grid-cols-[2fr_3fr] lg:gap-12 lg:px-8 lg:py-20">
          <div className="min-w-0">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl lg:leading-[1.1]">
              Manage customer support calls in one dashboard.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Track queues, assign agents, and keep every customer’s call history in one place.
            </p>
            <button
              type="button"
              onClick={handleTryDemo}
              className="mt-7 inline-flex min-h-[44px] items-center rounded-md bg-brand-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Try interactive demo
            </button>
          </div>
          <ConsolePreview />
        </section>

        <DemoVideo />
        <TelephoneEvolutionSection />
        <FeatureOverview isAuthenticated={isAuthenticated} onTryDemo={handleTryDemo} />
      </main>

      {/* Clean minimal footer */}
      <footer className="border-t border-slate-200 bg-slate-50/70">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-600 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            <span className="font-semibold text-slate-900">CallFlow</span> — Full-stack customer
            support call management project.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#top" className="hover:text-slate-900">
              Back to top
            </a>
            <a href="#architecture" className="hover:text-slate-900">
              Architecture
            </a>
            <a href="#benchmarks" className="hover:text-slate-900">
              Testing
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
