import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PhoneCall,
  PhoneMissed,
  RefreshCw,
} from 'lucide-react';
import { ApiClientError, analyticsApi, callsApi } from '../api';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import type { AgentPerformance, AnalyticsOverview, CallSummary, StatusCount } from '../types/api';
import {
  AGENT_AVAILABILITY_META,
  CALL_STATUS_META,
  formatDateTime,
  formatDuration,
  formatPercent,
} from '../utils/format';

interface DashboardState {
  overview: AnalyticsOverview | null;
  callsByStatus: StatusCount[];
  agentPerformance: AgentPerformance[];
  activeQueue: CallSummary[];
}

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardState>({
    overview: null,
    callsByStatus: [],
    agentPerformance: [],
    activeQueue: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async (background = false) => {
    if (background) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const [overview, callsByStatus, agentPerformance, queuedRes, inProgressRes] =
        await Promise.all([
          analyticsApi.getOverview(),
          analyticsApi.getCallsByStatus(),
          analyticsApi.getAgentPerformance(),
          callsApi.list({ status: 'QUEUED', page: 0, size: 5, sort: 'createdAt,desc' }).catch(() => null),
          callsApi.list({ status: 'IN_PROGRESS', page: 0, size: 5, sort: 'createdAt,desc' }).catch(() => null),
        ]);

      const activeQueue = [
        ...(queuedRes?.content ?? []),
        ...(inProgressRes?.content ?? []),
      ].slice(0, 6);

      setData({ overview, callsByStatus, agentPerformance, activeQueue });
    } catch (err) {
      if (err instanceof ApiClientError || err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to load dashboard analytics.');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard(false);
  }, [fetchDashboard]);

  if (isLoading && !data.overview) {
    return <LoadingSpinner label="Loading operations dashboard..." />;
  }

  const overview = data.overview;
  const activeQueueCount = overview ? overview.queuedCalls + overview.inProgressCalls : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Dashboard"
        description={
          user
            ? `Live call center overview for ${user.fullName}.`
            : 'Real-time call center KPIs, status breakdown, and agent performance.'
        }
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => void fetchDashboard(Boolean(overview))}
              disabled={isLoading || isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Link
              to="/calls"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
            >
              <span>Open Call Queue</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {error && (
        <ErrorBanner
          title="Unable to load analytics"
          message={error}
          action={
            <Button variant="secondary" onClick={() => void fetchDashboard(Boolean(overview))}>
              Retry
            </Button>
          }
        />
      )}

      {overview && (
        <>
          <section aria-label="Key performance metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Calls</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {overview.totalCalls.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg bg-brand-50 p-2.5 text-brand-600">
                  <PhoneCall className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {activeQueueCount.toLocaleString()} currently queued or in progress
              </p>
            </Card>

            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Completed Calls</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {overview.completedCalls.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {formatPercent(overview.completedCalls, overview.totalCalls)} completion rate
              </p>
            </Card>

            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Missed Calls</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {overview.missedCalls.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg bg-rose-50 p-2.5 text-rose-600">
                  <PhoneMissed className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {formatPercent(overview.missedCalls, overview.totalCalls)} of total volume
              </p>
            </Card>

            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">Average Duration</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {formatDuration(overview.averageDurationSeconds)}
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {overview.cancelledCalls.toLocaleString()} cancelled calls recorded
              </p>
            </Card>
          </section>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card
              className="lg:col-span-3"
              title="Active Queue"
              subtitle="Open queued and in-progress calls requiring attention"
              action={
                <Link
                  to="/calls"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline"
                >
                  <span>View all</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              {data.activeQueue.length === 0 ? (
                <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {activeQueueCount > 0
                        ? `${activeQueueCount.toLocaleString()} active call${activeQueueCount === 1 ? '' : 's'} (${overview.queuedCalls.toLocaleString()} queued, ${overview.inProgressCalls.toLocaleString()} in progress)`
                        : 'No active calls in the queue'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Open the queue view to filter calls, assign agents, or log a new call.
                    </p>
                  </div>
                  <Link
                    to="/calls"
                    className="shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Manage queue
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead>
                      <tr className="text-xs font-medium text-slate-500">
                        <th className="py-2.5 pr-4">Call</th>
                        <th className="px-3 py-2.5">Customer</th>
                        <th className="px-3 py-2.5">Agent</th>
                        <th className="px-3 py-2.5">Status</th>
                        <th className="py-2.5 pl-3 text-right">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.activeQueue.map((call) => {
                        const meta = CALL_STATUS_META[call.status];
                        return (
                          <tr key={call.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-4">
                              <Link
                                to={`/calls/${call.id}`}
                                className="font-mono text-xs font-semibold text-brand-700 hover:underline"
                              >
                                #{call.id}
                              </Link>
                            </td>
                            <td className="px-3 py-3">
                              <Link
                                to={`/customers/${call.customerId}`}
                                className="font-medium text-slate-900 hover:underline"
                              >
                                {call.customerName}
                              </Link>
                            </td>
                            <td className="px-3 py-3 text-xs text-slate-600">
                              {call.agentName ?? 'Unassigned'}
                            </td>
                            <td className="px-3 py-3">
                              <Badge tone={meta.tone}>{meta.label}</Badge>
                            </td>
                            <td className="py-3 pl-3 text-right text-xs text-slate-500">
                              {formatDateTime(call.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-xs font-medium">
                <Link className="text-brand-600 hover:underline" to="/customers">
                  Browse customers
                </Link>
                <span className="text-slate-300">•</span>
                <Link className="text-brand-600 hover:underline" to="/agents">
                  Manage agents
                </Link>
              </div>
            </Card>

            <Card
              className="lg:col-span-2"
              title="Calls by Status"
              subtitle="Distribution across lifecycle states"
            >
              {overview.totalCalls === 0 || data.callsByStatus.length === 0 ? (
                <EmptyState
                  title="No calls recorded yet"
                  description="Status breakdown will populate once inbound or outbound calls are logged."
                />
              ) : (
                <div className="space-y-4">
                  {data.callsByStatus.map((item) => {
                    const meta = CALL_STATUS_META[item.status];
                    const widthPercent =
                      overview.totalCalls > 0
                        ? Math.round((item.count / overview.totalCalls) * 100)
                        : 0;
                    return (
                      <div key={item.status} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                          </div>
                          <span className="font-medium tabular-nums text-slate-700">
                            {item.count.toLocaleString()} ({widthPercent}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${meta.barClass}`}
                            style={{ width: `${Math.min(100, Math.max(0, widthPercent))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          <Card
            title="Agent Performance"
            subtitle="Call volume, completion rate, and handling duration per agent"
          >
            {data.agentPerformance.length === 0 ? (
              <EmptyState
                title="No agent metrics available"
                description="Create agents and assign calls to view agent throughput and duration metrics."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead>
                    <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4">Agent</th>
                      <th className="px-4 py-3">Availability</th>
                      <th className="px-4 py-3 text-right">Total Calls</th>
                      <th className="px-4 py-3 text-right">Completed</th>
                      <th className="px-4 py-3 text-right">Missed</th>
                      <th className="px-4 py-3 text-right">Completion Rate</th>
                      <th className="py-3 pl-4 text-right">Avg Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.agentPerformance.map((agent) => {
                      const availability = AGENT_AVAILABILITY_META[agent.availabilityStatus];
                      return (
                        <tr key={agent.agentId} className="hover:bg-slate-50">
                          <td className="py-3 pr-4">
                            <p className="font-medium text-slate-900">{agent.agentName}</p>
                            <p className="text-xs text-slate-500">{agent.email}</p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone={availability.tone}>{availability.label}</Badge>
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-slate-900">
                            {agent.totalCalls.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-700">
                            {agent.completedCalls.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-700">
                            {agent.missedCalls.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-700">
                            {formatPercent(agent.completedCalls, agent.totalCalls)}
                          </td>
                          <td className="py-3 pl-4 text-right text-slate-700">
                            {formatDuration(agent.averageDurationSeconds)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
