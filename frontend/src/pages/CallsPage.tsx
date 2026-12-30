import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ApiClientError, agentsApi, callsApi } from '../api';
import { CreateCallModal } from '../components/calls/CreateCallModal';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
  PaginationBar,
} from '../components/ui';
import type { Agent, CallDetail, CallStatus, CallSummary, PageResponse } from '../types/api';
import {
  ALL_CALL_STATUSES,
  CALL_STATUS_META,
  formatDateTime,
  formatDuration,
} from '../utils/format';

const PAGE_SIZE = 10;

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Newest first' },
  { value: 'updatedAt,desc', label: 'Recently updated' },
  { value: 'startedAt,desc', label: 'Recently started' },
  { value: 'durationSeconds,desc', label: 'Longest duration' },
  { value: 'status,asc', label: 'Status (A–Z)' },
];

export function CallsPage() {
  const [callsPage, setCallsPage] = useState<PageResponse<CallSummary> | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<CallStatus | ''>('');
  const [agentIdFilter, setAgentIdFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sort, setSort] = useState('createdAt,desc');
  const [page, setPage] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createdCallBanner, setCreatedCallBanner] = useState<CallDetail | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    agentsApi
      .list({ size: 100, sort: 'firstName,asc' })
      .then((res) => {
        if (!cancelled) {
          setAgents(res.content);
        }
      })
      .catch(() => {
        // Agent filter list is optional helper data; queue fetch reports real connectivity errors.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchCalls = useCallback(async () => {
    if (fromDate && toDate && fromDate > toDate) {
      setIsLoading(false);
      setError('Start date cannot be after end date.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await callsApi.list({
        search: appliedSearch || undefined,
        status: statusFilter || undefined,
        agentId: agentIdFilter ? Number(agentIdFilter) : undefined,
        fromDate: fromDate ? new Date(`${fromDate}T00:00:00.000Z`).toISOString() : undefined,
        toDate: toDate ? new Date(`${toDate}T23:59:59.999Z`).toISOString() : undefined,
        page,
        size: PAGE_SIZE,
        sort,
      });
      setCallsPage(result);
    } catch (err) {
      if (err instanceof ApiClientError || err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to load calls.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [agentIdFilter, appliedSearch, fromDate, page, sort, statusFilter, toDate]);

  useEffect(() => {
    void fetchCalls();
  }, [fetchCalls]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = searchInput.trim();
    if (next === appliedSearch && page === 0) {
      void fetchCalls();
      return;
    }
    setPage(0);
    setAppliedSearch(next);
  };

  const extraFilters = [agentIdFilter, fromDate, toDate].filter(Boolean).length;
  const hasActiveFilters = Boolean(
    appliedSearch || searchInput || statusFilter || agentIdFilter || fromDate || toDate,
  );

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setStatusFilter('');
    setAgentIdFilter('');
    setFromDate('');
    setToDate('');
    setPage(0);
  };

  const handleCallCreated = (created: CallDetail) => {
    setCreateOpen(false);
    setCreatedCallBanner(created);
    if (page !== 0) {
      setPage(0);
    } else {
      void fetchCalls();
    }
  };

  const calls = callsPage?.content ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calls"
        description="Track open calls and find past conversations."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => void fetchCalls()}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Log call</span>
            </Button>
          </>
        }
      />

      {createdCallBanner && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              Created Call #{createdCallBanner.id} for {createdCallBanner.customerName}.
            </span>
            <Link
              to={`/calls/${createdCallBanner.id}`}
              className="font-semibold text-emerald-800 underline hover:text-emerald-950"
            >
              Open call details
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setCreatedCallBanner(null)}
            aria-label="Dismiss notification"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <ErrorBanner
          title="Unable to load calls"
          message={error}
          action={
            <Button variant="secondary" onClick={() => void fetchCalls()}>
              Retry
            </Button>
          }
        />
      )}

      <Card
        className="directory"
        title="Call queue"
        subtitle={
          callsPage
            ? `${callsPage.totalElements.toLocaleString()} call${
                callsPage.totalElements === 1 ? '' : 's'
              }`
            : 'Filter by keyword, status, assigned agent, or date range'
        }
        action={
          hasActiveFilters ? (
            <Button variant="ghost" onClick={handleClearFilters}>
              Clear filters
            </Button>
          ) : undefined
        }
      >
        <div className="space-y-5">
          <form onSubmit={handleSearchSubmit} className="space-y-3">
            <div className="call-toolbar">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  aria-label="Search calls"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Name, email or phone"
                  className="block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </div>
              <Button type="submit" variant="secondary">
                Search
              </Button>
              <select
                id="calls-status-filter"
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setPage(0);
                  setStatusFilter(e.target.value as CallStatus | '');
                }}
                className="block min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                <option value="">All statuses</option>
                {ALL_CALL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {CALL_STATUS_META[status].label}
                  </option>
                ))}
              </select>
              <select
                id="calls-sort"
                aria-label="Sort calls"
                value={sort}
                onChange={(e) => {
                  setPage(0);
                  setSort(e.target.value);
                }}
                className="block min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <Button variant="secondary" aria-expanded={filtersOpen} aria-controls="call-filters"
                onClick={() => setFiltersOpen(!filtersOpen)}>
                <SlidersHorizontal size={16} />
                Filters{extraFilters > 0 ? ` (${extraFilters})` : ''}
              </Button>
            </div>
            <div id="call-filters" hidden={!filtersOpen}>
              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="calls-agent-filter" className="block text-xs font-medium text-slate-600">
                    Assigned agent
                  </label>
                  <select
                    id="calls-agent-filter"
                    aria-label="Filter by agent"
                    value={agentIdFilter}
                    onChange={(e) => {
                      setPage(0);
                      setAgentIdFilter(e.target.value);
                    }}
                    className="mt-1 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  >
                    <option value="">All agents</option>
                    {agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.firstName} {agent.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="calls-from-date" className="block text-xs font-medium text-slate-600">
                    From date
                  </label>
                  <input
                    id="calls-from-date"
                    type="date"
                    value={fromDate}
                    onChange={(e) => {
                      setPage(0);
                      setFromDate(e.target.value);
                    }}
                    className="mt-1 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </div>

                <div>
                  <label htmlFor="calls-to-date" className="block text-xs font-medium text-slate-600">
                    To date
                  </label>
                  <input
                    id="calls-to-date"
                    type="date"
                    value={toDate}
                    onChange={(e) => {
                      setPage(0);
                      setToDate(e.target.value);
                    }}
                    className="mt-1 block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                </div>
              </div>
            </div>
          </form>

          {isLoading && !callsPage ? (
            <LoadingSpinner label="Loading call queue..." />
          ) : calls.length === 0 ? (
            hasActiveFilters ? (
              <EmptyState
                title="No matching calls"
                description="Try adjusting your status, agent, keyword, or date range filters."
                action={
                  <Button variant="secondary" onClick={handleClearFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="No calls recorded yet"
                description="Log your first support call to track assignment, duration, and resolution notes."
                action={
                  <Button onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4" />
                    <span>Log call</span>
                  </Button>
                }
              />
            )
          ) : (
            <>
              <table className="records call-list">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Assigned agent</th>
                    <th>Duration</th>
                    <th>Notes</th>
                    <th>Logged</th>
                    <th className="text-right">Call</th>
                  </tr>
                </thead>
                <tbody>
                  {calls.map((call) => {
                    const meta = CALL_STATUS_META[call.status];
                    return (
                      <tr key={call.id}>
                        <td>
                          <div className="person">
                            <Avatar name={call.customerName} />
                            <div>
                              <Link to={`/customers/${call.customerId}`} className="font-semibold">
                                {call.customerName}
                              </Link>
                              <p className="text-xs text-slate-500">{call.customerEmail}</p>
                            </div>
                          </div>
                        </td>
                        <td data-label="Status"><Badge tone={meta.tone}>{meta.label}</Badge></td>
                        <td data-label="Agent">{call.agentName ?? <span className="text-slate-500">Unassigned</span>}</td>
                        <td data-label="Duration">{formatDuration(call.durationSeconds)}</td>
                        <td data-label="Notes">{call.noteCount}</td>
                        <td data-label="Logged">{formatDateTime(call.createdAt)}</td>
                        <td>
                          <Link to={`/calls/${call.id}`} className="text-link justify-end" aria-label={`Open call #${call.id}`}>
                            #{call.id} <ArrowRight size={15} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {callsPage && (
                <PaginationBar
                  page={callsPage.page}
                  size={callsPage.size}
                  totalElements={callsPage.totalElements}
                  totalPages={callsPage.totalPages}
                  first={callsPage.first}
                  last={callsPage.last}
                  itemLabel="calls"
                  onPageChange={(nextPage) => setPage(nextPage)}
                />
              )}
            </>
          )}
        </div>
      </Card>

      <CreateCallModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCallCreated}
      />
    </div>
  );
}
