import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { ApiClientError, analyticsApi, callsApi } from '../api';
import { Button, ErrorBanner, LoadingSpinner, PageHeader } from '../components/ui';
import { CallMetrics, CallBreakdown } from '../components/dashboard/CallMetrics';
import { ActiveQueue, AgentPerformanceTable } from '../components/dashboard/TeamActivity';
import { useAuth } from '../context/AuthContext';
import type { AgentPerformance, AnalyticsOverview, CallSummary, StatusCount } from '../types/api';

interface DashboardState {
  overview: AnalyticsOverview | null;
  callsByStatus: StatusCount[];
  agentPerformance: AgentPerformance[];
  activeQueue: CallSummary[];
}

export function DashboardPage() {
  const { user, isDemoMode } = useAuth();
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
  return (
    <div className="space-y-5">
      <PageHeader
        title="Operations Dashboard"
        description={isDemoMode
          ? 'Explore the demo with sample calls, customers and agents.'
          : `Live call center overview for ${user?.fullName ?? 'your team'}.`}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => void fetchDashboard(Boolean(overview))}
              disabled={isLoading || isRefreshing}
            >
              <RefreshCw size={16} className={isRefreshing ? 'motion-safe:animate-spin' : ''} />
              {isRefreshing ? 'Refreshing…' : 'Refresh'}
            </Button>
            <Link to="/calls" className="queue-button">
              Open Call Queue <ArrowRight size={17} />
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
          <CallMetrics overview={overview} />
          <div className="dashboard-grid">
            <ActiveQueue calls={data.activeQueue} count={overview.queuedCalls + overview.inProgressCalls} />
            <CallBreakdown statuses={data.callsByStatus} total={overview.totalCalls} />
          </div>
          <AgentPerformanceTable agents={data.agentPerformance} />
        </>
      )}
    </div>
  );
}
