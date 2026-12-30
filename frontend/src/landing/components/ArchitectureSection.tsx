import { ArrowRight, ExternalLink } from 'lucide-react';

const DATA_ENTITIES = [
  {
    name: 'User',
    details: 'Authentication credentials (BCrypt) and role check constraint (ADMIN, AGENT).',
  },
  {
    name: 'Customer',
    details: 'Contact profile (name, email, phone) linked to chronological call history.',
  },
  {
    name: 'Agent',
    details: 'Support roster with availability constraint (AVAILABLE, BUSY, AWAY, OFFLINE).',
  },
  {
    name: 'Call',
    details: 'Lifecycle state, assigned agent, timestamps, and non-negative duration checks.',
  },
  {
    name: 'CallNote',
    details: 'Timestamped notes attached to a call and optionally linked to an author agent.',
  },
];

const CORE_ENDPOINTS = [
  { method: 'POST', path: '/api/auth/login', purpose: 'Issue stateless JWT bearer token' },
  { method: 'GET', path: '/api/calls', purpose: 'Filter by status, agent, customer, date, sort' },
  { method: 'PATCH', path: '/api/calls/{id}/assign', purpose: 'Assign call with availability check' },
  { method: 'PATCH', path: '/api/calls/{id}/status', purpose: 'Validate and apply state transition' },
  { method: 'POST', path: '/api/calls/{id}/notes', purpose: 'Append timestamped call note' },
  { method: 'GET', path: '/api/customers/{id}/calls', purpose: 'Paginated customer call history' },
  { method: 'GET', path: '/api/analytics/overview', purpose: 'Database-aggregated queue totals' },
];

export function ArchitectureSection({
  swaggerAvailable,
  swaggerUiUrl,
}: {
  swaggerAvailable: boolean;
  swaggerUiUrl: string;
}) {
  return (
    <section
      id="architecture"
      className="scroll-mt-20 border-t border-slate-200 bg-slate-50/60"
    >
      <div className="site-width py-16 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Architecture and engineering details
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-600">
            Decoupled React SPA and Spring Boot 3 REST API backed by PostgreSQL 16 and Flyway
            migrations. Designed for strict server-side validation and role-based access control.
          </p>
        </div>

        {/* Simple architectural flow diagram */}
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <p className="mb-4 text-xs font-medium text-slate-500">Request flow</p>
          <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:gap-2">
            <div className="flex-1 rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">React 18 + TypeScript</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Vite 6, Tailwind CSS, React Router, typed API client, and optional in-memory demo
                sandbox.
              </p>
            </div>

            <ArrowRight
              aria-hidden="true"
              className="mx-auto h-4 w-4 shrink-0 rotate-90 text-slate-400 lg:rotate-0"
            />

            <div className="flex-1 rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">Nginx / Vite Proxy</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Serves SPA static routes and forwards <code className="font-mono">/api/*</code> and
                OpenAPI docs to port 8080.
              </p>
            </div>

            <ArrowRight
              aria-hidden="true"
              className="mx-auto h-4 w-4 shrink-0 rotate-90 text-slate-400 lg:rotate-0"
            />

            <div className="flex-1 rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">Java 21 + Spring Boot 3</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Spring Security stateless JWT filter, <code className="font-mono">@PreAuthorize</code>{' '}
                RBAC, lifecycle validator, and OpenAPI 3.
              </p>
            </div>

            <ArrowRight
              aria-hidden="true"
              className="mx-auto h-4 w-4 shrink-0 rotate-90 text-slate-400 lg:rotate-0"
            />

            <div className="flex-1 rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">PostgreSQL 16 + Flyway</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Migrations V1–V3, Hibernate schema validation, check constraints, and supporting
                indexes.
              </p>
            </div>
          </div>
        </div>

        {/* Validated Call-State Transitions */}
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              Validated call-state transitions
            </h3>
            <span className="font-mono text-xs text-slate-500">
              CallLifecycleValidator.java
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Invalid state changes are rejected server-side with HTTP 422. Terminal states cannot be
            reopened.
          </p>

          <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
            <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-center">
              <p className="font-mono text-xs font-semibold text-amber-900">QUEUED</p>
            </div>
            <ArrowRight
              aria-hidden="true"
              className="mx-auto h-4 w-4 shrink-0 rotate-90 text-slate-400 md:mx-0 md:rotate-0"
            />
            <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-2.5 text-center">
              <p className="font-mono text-xs font-semibold text-blue-900">IN_PROGRESS</p>
            </div>
            <ArrowRight
              aria-hidden="true"
              className="mx-auto h-4 w-4 shrink-0 rotate-90 text-slate-400 md:mx-0 md:rotate-0"
            />
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-xs font-semibold text-emerald-900">
                COMPLETED
              </span>
              <span className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 font-mono text-xs font-semibold text-rose-900">
                MISSED
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs font-semibold text-slate-700">
                CANCELLED
              </span>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Calls in <code className="font-mono">QUEUED</code> may also transition directly to{' '}
            <code className="font-mono">MISSED</code> or{' '}
            <code className="font-mono">CANCELLED</code>.
          </p>
        </div>

        {/* Data Model + Representative REST Endpoints */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">PostgreSQL data model</h3>
              <a
                href="https://github.com/anmolpy/CallFlow/blob/main/DATABASE.md"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
              >
                DATABASE.md
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              {DATA_ENTITIES.map((entity) => (
                <div key={entity.name} className="py-2.5">
                  <dt className="font-mono text-xs font-semibold text-slate-900">{entity.name}</dt>
                  <dd className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {entity.details}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div id="api-overview" className="scroll-mt-24 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">Key REST endpoints</h3>
              {swaggerAvailable ? (
                <a
                  href={swaggerUiUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
                >
                  Open Swagger UI
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-xs text-slate-500">17 OpenAPI 3 paths</span>
              )}
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {CORE_ENDPOINTS.map((ep) => (
                <div
                  key={`${ep.method}-${ep.path}`}
                  className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 lg:flex-col lg:items-start lg:gap-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-12 shrink-0 font-mono text-[11px] font-semibold text-slate-500">
                      {ep.method}
                    </span>
                    <code className="font-mono text-xs text-slate-900 [overflow-wrap:anywhere]">{ep.path}</code>
                  </div>
                  <span className="text-xs text-slate-500 sm:text-right">{ep.purpose}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
