import { ExternalLink } from 'lucide-react';

const JMETER_SCENARIOS = [
  {
    name: '01-concurrent-call-creation',
    users: '25',
    samples: '13,668',
    errorRate: '0.00%',
    avgMs: '50.04 ms',
    p95Ms: '79.0 ms',
    throughput: '428.99 /s',
  },
  {
    name: '02-customer-search-retrieval',
    users: '30',
    samples: '30,570',
    errorRate: '0.00%',
    avgMs: '26.80 ms',
    p95Ms: '51.0 ms',
    throughput: '970.66 /s',
  },
  {
    name: '03-call-assignment',
    users: '20',
    samples: '23,630',
    errorRate: '0.00%',
    avgMs: '23.05 ms',
    p95Ms: '30.0 ms',
    throughput: '751.42 /s',
  },
  {
    name: '04-complete-call-lifecycle',
    users: '15',
    samples: '29,930',
    errorRate: '0.00%',
    avgMs: '13.63 ms',
    p95Ms: '18.0 ms',
    throughput: '947.81 /s',
  },
  {
    name: '05-analytics-performance',
    users: '25',
    samples: '18,450',
    errorRate: '0.00%',
    avgMs: '37.25 ms',
    p95Ms: '49.0 ms',
    throughput: '585.57 /s',
  },
];

export function BenchmarksSection() {
  return (
    <section
      id="benchmarks"
      className="scroll-mt-20 border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Testing and local benchmarks
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600">
              Automated backend, frontend, and CI checks verify correctness. Performance figures
              below are baseline Apache JMeter 5.6.3 runs on a local machine, not production traffic.
            </p>
          </div>
          <a
            href="https://github.com/anmolpy/CallFlow/blob/main/performance-tests/README.md"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <span>Benchmark methodology</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Automated test summary */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">Backend suite (Maven)</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              67 tests + 1 Testcontainers IT
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              JUnit 5, Mockito, and PostgreSQL integration test with JaCoCo ≥80% line-coverage gate.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">Frontend suite (Vitest)</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              21 tests across 9 files
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Covers auth, dashboard, customers, calls, agents, demo sandbox, and TypeScript strict
              build.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">CI pipeline (GitHub Actions)</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">3 automated jobs</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Runs Maven verify against <code className="font-mono">postgres:16-alpine</code>,
              frontend checks, and Docker Compose build.
            </p>
          </div>
        </div>

        {/* Local JMeter table */}
        <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <span className="font-medium text-slate-900">
              Local Apache JMeter 5.6.3 results (baseline only, not production)
            </span>
            <span>
              Java 21.0.6 · dev profile · HikariCP max pool 10 · isolated postgres:16-alpine · 5s
              ramp-up / 30s per scenario
            </span>
          </div>

          <div role="region" aria-label="Local benchmark results" tabIndex={0} className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500">
            <table className="min-w-[720px] w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-white text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Scenario</th>
                  <th className="px-4 py-3 text-right">Users</th>
                  <th className="px-4 py-3 text-right">Samples</th>
                  <th className="px-4 py-3 text-right">Error %</th>
                  <th className="px-4 py-3 text-right">Avg</th>
                  <th className="px-4 py-3 text-right">P95</th>
                  <th className="px-4 py-3 text-right">Throughput</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {JMETER_SCENARIOS.map((row) => (
                  <tr key={row.name} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs text-slate-900">{row.name}</td>
                    <td className="px-4 py-3 text-right text-slate-600">{row.users}</td>
                    <td className="px-4 py-3 text-right text-slate-700">{row.samples}</td>
                    <td className="px-4 py-3 text-right text-emerald-700">{row.errorRate}</td>
                    <td className="px-4 py-3 text-right text-slate-700">{row.avgMs}</td>
                    <td className="px-4 py-3 text-right text-slate-700">{row.p95Ms}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {row.throughput}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs leading-relaxed text-slate-600">
            <strong className="font-medium text-slate-800">Observed local bottlenecks:</strong>{' '}
            HikariCP pool contention at 25 concurrent writers (<code className="font-mono">maximum-pool-size: 10</code>),
            pagination and <code className="font-mono">COUNT(*)</code> overhead on{' '}
            <code className="font-mono">GET /api/customers/{'{id}'}/calls</code>, full-table
            aggregation on <code className="font-mono">GET /api/analytics/agent-performance</code>{' '}
            (~29.8k rows after preceding write scenarios), and per-request{' '}
            <code className="font-mono">users</code> lookup inside the JWT filter.
          </div>
        </div>

        {/* Artifact links */}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
          <a
            href="https://github.com/anmolpy/CallFlow/blob/main/.github/workflows/ci.yml"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-brand-600 hover:underline"
          >
            CI workflow (.github/workflows/ci.yml)
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://github.com/anmolpy/CallFlow/blob/main/performance-tests/README.md"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-brand-600 hover:underline"
          >
            JMeter plans &amp; reports
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://github.com/anmolpy/CallFlow/blob/main/DATABASE.md"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-brand-600 hover:underline"
          >
            Schema documentation (DATABASE.md)
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://github.com/anmolpy/CallFlow/blob/main/MILESTONES.md"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-brand-600 hover:underline"
          >
            Build log (MILESTONES.md)
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </section>
  );
}
