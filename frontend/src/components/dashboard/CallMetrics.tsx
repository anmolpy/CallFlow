import { CheckCircle2, Clock, PhoneCall, PhoneMissed } from 'lucide-react';
import type { AnalyticsOverview, StatusCount } from '../../types/api';
import { CALL_STATUS_META, formatDuration, formatPercent } from '../../utils/format';
import { Card, EmptyState } from '../ui';

const wave = [12, 30, 19, 42, 67, 47, 24, 40, 78, 96, 64, 37, 22, 50, 83, 60, 33, 20, 46, 31];

export function CallMetrics({ overview }: { overview: AnalyticsOverview }) {
  const { totalCalls, queuedCalls, inProgressCalls, missedCalls, completedCalls } = overview;
  const metrics = [
    { label: 'Total calls', icon: PhoneCall, value: totalCalls.toLocaleString(),
      note: `${queuedCalls} queued · ${inProgressCalls} in progress` },
    { label: 'Completed', icon: CheckCircle2, value: completedCalls.toLocaleString(),
      note: `${formatPercent(completedCalls, totalCalls)} completion rate` },
    { label: 'Missed calls', icon: PhoneMissed, value: missedCalls.toLocaleString(),
      note: `${formatPercent(missedCalls, totalCalls)} of all calls` },
    { label: 'Avg. duration', icon: Clock, value: formatDuration(overview.averageDurationSeconds),
      note: 'Average time per call' },
  ];

  return (
    <section aria-label="Key performance metrics" className="metrics">
      {metrics.map(({ label, value, note, icon: Icon }, index) => (
        <div key={label} className="panel metric">
          {index === 0 && (
            <div className="metric-wave" aria-hidden="true">
              {wave.map((height, i) => <span key={i} style={{ height: height + '%' }} />)}
            </div>
          )}
          <p className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="metric-icon"><Icon size={17} aria-hidden="true" /></span>
            {label}
          </p>
          <p className="metric-value">{value}</p>
          <p className="metric-note">{note}</p>
        </div>
      ))}
    </section>
  );
}

export function CallBreakdown({ statuses, total }: { statuses: StatusCount[]; total: number }) {
  const segments = [...statuses].sort((a, b) => b.count - a.count);
  const sum = segments.reduce((n, item) => n + item.count, 0);
  let offset = 0;
  return (
    <Card title="Calls by status" className="breakdown">
      {total === 0 || sum === 0 ? (
        <EmptyState title="No calls recorded yet" description="Log a call to see its status here." />
      ) : (
        <div className="chart">
          <div className="donut" aria-hidden="true">
            <svg viewBox="0 0 100 100" className="-rotate-90">
              {segments.map(({ status, count }) => {
                const start = offset;
                const share = 100 * count / sum;
                offset += share;
                const gap = share === 100 ? 0 : Math.min(1, share / 4);
                return (
                  <circle key={status} cx="50" cy="50" r="44" fill="none" strokeWidth="11"
                    pathLength="100" strokeDashoffset={-start}
                    strokeDasharray={`${share - gap} ${100 - share + gap}`}
                    stroke={CALL_STATUS_META[status].color} />
                );
              })}
            </svg>
            <div className="absolute inset-0 grid place-content-center text-center">
              <strong className="text-3xl tracking-tight">{total.toLocaleString()}</strong>
              <span className="text-xs text-slate-600">Total calls</span>
            </div>
          </div>
          <ul className="space-y-3.5 text-sm">
            {segments.map(({ status, count }) => (
              <li key={status} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: CALL_STATUS_META[status].color }} />
                <span className="text-slate-600">{CALL_STATUS_META[status].label}</span>
                <span className="ml-auto font-semibold tabular-nums">{count.toLocaleString()} ({formatPercent(count, total)})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
