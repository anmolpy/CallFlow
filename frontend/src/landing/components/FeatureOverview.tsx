import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { API_BASE_URL } from '../../api';
import { ArchitectureSection } from './ArchitectureSection';
import { BenchmarksSection } from './BenchmarksSection';

function resolveBackendRoot(): string {
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    return API_BASE_URL.replace(/\/api$/i, '');
  }
  return '';
}

export function FeatureOverview({
  isAuthenticated,
  onTryDemo,
}: {
  isAuthenticated: boolean;
  onTryDemo?: () => void;
}) {
  const [swaggerAvailable, setSwaggerAvailable] = useState(false);
  const backendRoot = resolveBackendRoot();
  const swaggerUiUrl = `${backendRoot}/swagger-ui/index.html`;
  const swaggerConfigUrl = `${backendRoot}/v3/api-docs/swagger-config`;

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    fetch(swaggerConfigUrl, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || !contentType.includes('application/json')) {
          return false;
        }
        const payload = (await res.json()) as Record<string, unknown>;
        return Boolean(payload && (payload.url || payload.configUrl || payload.urls));
      })
      .then((available) => {
        if (!cancelled) {
          setSwaggerAvailable(available);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSwaggerAvailable(false);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [swaggerConfigUrl]);

  return (
    <div className="bg-white text-slate-900">
      <ArchitectureSection
        swaggerAvailable={swaggerAvailable}
        swaggerUiUrl={swaggerUiUrl}
      />

      <BenchmarksSection />

      {/* Quiet secondary API / Demo strip */}
      <section
        id="api-overview"
        className="scroll-mt-20 border-t border-slate-200 bg-slate-50/70"
      >
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Try CallFlow or inspect the repository
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {swaggerAvailable
                ? 'A live backend API is reachable. Open Swagger UI, sign in with real credentials, or explore the in-memory demo sandbox.'
                : 'No backend is required to explore the interactive demo sandbox. Run the full Spring Boot + PostgreSQL stack locally with Docker Compose.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isAuthenticated && onTryDemo && (
              <button
                type="button"
                onClick={onTryDemo}
                className="inline-flex min-h-[42px] items-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                Try interactive demo
              </button>
            )}
            <a
              href="https://github.com/anmolpy/CallFlow"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
            >
              <span>View source code</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            {swaggerAvailable && (
              <a
                href={swaggerUiUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                <span>Explore Swagger UI</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="inline-flex min-h-[42px] items-center rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {isAuthenticated ? 'Open console' : 'Sign in'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
