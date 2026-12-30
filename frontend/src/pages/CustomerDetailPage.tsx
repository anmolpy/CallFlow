import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Mail,
  Phone,
  CheckCircle2,
  Pencil,
  PhoneCall,
  Plus,
  X,
} from 'lucide-react';
import { ApiClientError, customersApi } from '../api';
import { CreateCallModal } from '../components/calls/CreateCallModal';
import { CustomerFormModal } from '../components/customers/CustomerFormModal';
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
import type { CallDetail, CallSummary, Customer, PageResponse } from '../types/api';
import { CALL_STATUS_META, formatDateTime, formatDuration } from '../utils/format';

const PAGE_SIZE = 10;

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const customerId = Number(id);
  const validId = Number.isInteger(customerId) && customerId > 0;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [callsPage, setCallsPage] = useState<PageResponse<CallSummary> | null>(null);
  const [page, setPage] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createCallOpen, setCreateCallOpen] = useState(false);

  const loadCustomerAndCalls = useCallback(async () => {
    if (!validId) {
      setIsLoading(false);
      setError('Invalid customer ID.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [customerData, historyPage] = await Promise.all([
        customersApi.getById(customerId),
        customersApi.getCalls(customerId, page, PAGE_SIZE),
      ]);
      setCustomer(customerData);
      setCallsPage(historyPage);
    } catch (err) {
      if (err instanceof ApiClientError || err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to load customer details.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [customerId, page, validId]);

  useEffect(() => {
    void loadCustomerAndCalls();
  }, [loadCustomerAndCalls]);

  const handleCustomerUpdated = (updated: Customer) => {
    setCustomer(updated);
    setEditModalOpen(false);
    setStatusMessage(`Updated contact details for ${updated.firstName} ${updated.lastName}.`);
  };

  const handleCallCreated = (created: CallDetail) => {
    setCreateCallOpen(false);
    navigate(`/calls/${created.id}`);
  };

  if (isLoading && !customer) {
    return <LoadingSpinner label="Loading customer profile..." />;
  }

  const calls = callsPage?.content ?? [];

  return (
    <div className="detail-page space-y-5">
      <div>
        <Link
          to="/customers"
          className="text-link w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to customers</span>
        </Link>
      </div>

      {error && !customer ? (
        <ErrorBanner
          title="Unable to load customer"
          message={error}
          action={
            validId ? (
              <Button variant="secondary" onClick={() => void loadCustomerAndCalls()}>
                Retry
              </Button>
            ) : undefined
          }
        />
      ) : (
        customer && (
          <>
            <PageHeader
              title={`${customer.firstName} ${customer.lastName}`}
              description={`Customer #${customer.id}`}
              leading={<Avatar name={`${customer.firstName} ${customer.lastName}`} large />}
              actions={
                <>
                  <Button variant="secondary" onClick={() => setEditModalOpen(true)}>
                    <Pencil className="h-4 w-4" />
                    <span>Edit customer</span>
                  </Button>
                  <Button onClick={() => setCreateCallOpen(true)}>
                    <Plus className="h-4 w-4" />
                    <span>Log call</span>
                  </Button>
                </>
              }
            />

            {statusMessage && (
              <div
                role="status"
                className="flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900"
              >
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>{statusMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusMessage(null)}
                  aria-label="Dismiss notification"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {error && (
              <ErrorBanner
                title="Refresh failed"
                message={error}
                action={
                  <Button variant="secondary" onClick={() => void loadCustomerAndCalls()}>
                    Retry
                  </Button>
                }
              />
            )}

            <div className="profile-grid">
              <Card title="Contact details" className="contact-panel">
                <dl className="contact-list text-sm">
                  <div>
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email</span>
                    </dt>
                    <dd className="mt-1 break-all font-medium text-slate-900">{customer.email}</dd>
                  </div>

                  <div>
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Phone className="h-3.5 w-3.5" />
                      <span>Phone number</span>
                    </dt>
                    <dd className="mt-1 font-medium text-slate-900">{customer.phoneNumber}</dd>
                  </div>

                  <div>
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Created</span>
                    </dt>
                    <dd className="mt-1 text-slate-700">{formatDateTime(customer.createdAt)}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Last updated
                    </dt>
                    <dd className="mt-1 text-slate-700">{formatDateTime(customer.updatedAt)}</dd>
                  </div>
                </dl>
              </Card>

              <Card
                title="Call history"
                subtitle={
                  callsPage
                    ? `${callsPage.totalElements.toLocaleString()} call${
                        callsPage.totalElements === 1 ? '' : 's'
                      } recorded`
                    : 'Customer support interactions'
                }
                action={<PhoneCall className="h-5 w-5 text-brand-600" />}
                className="history-panel"
              >
                {calls.length === 0 ? (
                  <EmptyState
                    title="No calls logged for this customer"
                    description="Log a support call to begin tracking assignment, duration, and resolution notes."
                    action={
                      <Button onClick={() => setCreateCallOpen(true)}>
                        <Plus className="h-4 w-4" />
                        <span>Log call</span>
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    <table className="records">
                      <thead>
                        <tr>
                          <th>Call</th><th>Status</th><th>Agent</th><th>Duration</th><th>Logged</th>
                        </tr>
                      </thead>
                      <tbody>
                        {calls.map((call) => {
                          const meta = CALL_STATUS_META[call.status];
                          return (
                            <tr key={call.id}>
                              <td>
                                <Link className="text-link" to={`/calls/${call.id}`} aria-label={`Open call #${call.id}`}>
                                  #{call.id} <ArrowRight size={15} />
                                </Link>
                              </td>
                              <td data-label="Status"><Badge tone={meta.tone}>{meta.label}</Badge></td>
                              <td data-label="Agent">{call.agentName ?? 'Unassigned'}</td>
                              <td data-label="Duration">{formatDuration(call.durationSeconds)}</td>
                              <td data-label="Logged">{formatDateTime(call.createdAt)}</td>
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
                  </div>
                )}
              </Card>
            </div>

            <CustomerFormModal
              open={editModalOpen}
              customer={customer}
              onClose={() => setEditModalOpen(false)}
              onSaved={handleCustomerUpdated}
            />

            <CreateCallModal
              open={createCallOpen}
              presetCustomer={customer}
              onClose={() => setCreateCallOpen(false)}
              onCreated={handleCallCreated}
            />
          </>
        )
      )}
    </div>
  );
}
