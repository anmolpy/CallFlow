import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { ApiClientError, customersApi } from '../api';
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
import type { Customer, PageResponse } from '../types/api';
import { formatDateTime } from '../utils/format';

const PAGE_SIZE = 10;

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Newest first' },
  { value: 'updatedAt,desc', label: 'Recently updated' },
  { value: 'lastName,asc', label: 'Last name (A–Z)' },
  { value: 'firstName,asc', label: 'First name (A–Z)' },
];

export function CustomersPage() {
  const [directory, setDirectory] = useState<PageResponse<Customer> | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [sort, setSort] = useState('createdAt,desc');
  const [page, setPage] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await customersApi.list({
        query: appliedQuery || undefined,
        page,
        size: PAGE_SIZE,
        sort,
      });
      setDirectory(result);
    } catch (err) {
      if (err instanceof ApiClientError || err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to load customers.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [appliedQuery, page, sort]);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextQuery = searchInput.trim();
    if (nextQuery === appliedQuery && page === 0) {
      void fetchCustomers();
      return;
    }
    setPage(0);
    setAppliedQuery(nextQuery);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    if (appliedQuery === '' && page === 0) {
      void fetchCustomers();
      return;
    }
    setPage(0);
    setAppliedQuery('');
  };

  const openCreateModal = () => {
    setEditingCustomer(null);
    setModalOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setModalOpen(true);
  };

  const handleSaved = (saved: Customer, mode: 'create' | 'edit') => {
    setModalOpen(false);
    setEditingCustomer(null);
    setStatusMessage(
      mode === 'create'
        ? `Added ${saved.firstName} ${saved.lastName} to customers.`
        : `Updated contact details for ${saved.firstName} ${saved.lastName}.`,
    );

    if (mode === 'create' && page !== 0) {
      setPage(0);
    } else {
      void fetchCustomers();
    }
  };

  const customers = directory?.content ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Find contact details and review past calls."
        actions={
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            <span>Add customer</span>
          </Button>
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
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <ErrorBanner
          title="Unable to load customers"
          message={error}
          action={
            <Button variant="secondary" onClick={() => void fetchCustomers()}>
              Retry
            </Button>
          }
        />
      )}

      <Card
        className="directory"
        title="Customer directory"
        subtitle={
          directory
            ? `${directory.totalElements.toLocaleString()} customer${
                directory.totalElements === 1 ? '' : 's'
              }`
            : 'Filter by customer name, email, or phone number'
        }
        action={
          appliedQuery ? (
            <Badge tone="info">Filter: &ldquo;{appliedQuery}&rdquo;</Badge>
          ) : undefined
        }
      >
        <div className="space-y-5">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="customer-search"
                  type="search"
                  aria-label="Search customers"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Name, email or phone"
                  className="block min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
              </div>

              <div className="flex items-center gap-2">
                <Button type="submit" variant="secondary">
                  Search
                </Button>
                {(searchInput || appliedQuery) && (
                  <Button variant="ghost" onClick={handleClearSearch}>
                    Clear search
                  </Button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="customer-sort" className="shrink-0 text-sm font-medium text-slate-600">
                Sort
              </label>
              <select
                id="customer-sort"
                aria-label="Sort customers"
                value={sort}
                onChange={(e) => {
                  setPage(0);
                  setSort(e.target.value);
                }}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </form>

          {isLoading && !directory ? (
            <LoadingSpinner label="Loading customer directory..." />
          ) : customers.length === 0 ? (
            appliedQuery ? (
              <EmptyState
                title="No matching customers"
                description={`No customer records match "${appliedQuery}".`}
                action={
                  <Button variant="secondary" onClick={handleClearSearch}>
                    Clear search
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="No customers yet"
                description="Add your first customer record to track calls and support history."
                action={
                  <Button onClick={openCreateModal}>
                    <Plus className="h-4 w-4" />
                    <span>Add customer</span>
                  </Button>
                }
              />
            )
          ) : (
            <>
              <table className="records">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Added</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => {
                    const name = `${customer.firstName} ${customer.lastName}`;
                    return (
                      <tr key={customer.id}>
                        <td>
                          <div className="person">
                            <Avatar name={name} />
                            <div>
                              <Link className="font-semibold" to={`/customers/${customer.id}`}>{name}</Link>
                              <p className="text-xs text-slate-500">{customer.email}</p>
                            </div>
                          </div>
                        </td>
                        <td data-label="Phone">{customer.phoneNumber}</td>
                        <td data-label="Added">{formatDateTime(customer.createdAt)}</td>
                        <td>
                          <div className="flex flex-wrap items-center justify-end gap-4">
                            <Button variant="secondary" onClick={() => openEditModal(customer)} aria-label={`Edit ${name}`}>
                              <Pencil size={14} /> Edit
                            </Button>
                            <Link className="text-link" to={`/customers/${customer.id}`}>
                              View profile <ArrowRight size={15} />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {directory && (
                <PaginationBar
                  page={directory.page}
                  size={directory.size}
                  totalElements={directory.totalElements}
                  totalPages={directory.totalPages}
                  first={directory.first}
                  last={directory.last}
                  itemLabel="customers"
                  onPageChange={(nextPage) => setPage(nextPage)}
                />
              )}
            </>
          )}
        </div>
      </Card>

      <CustomerFormModal
        open={modalOpen}
        customer={editingCustomer}
        onClose={() => {
          setModalOpen(false);
          setEditingCustomer(null);
        }}
        onSaved={handleSaved}
      />
    </div>
  );
}
