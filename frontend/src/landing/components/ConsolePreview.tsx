import { Headset, LayoutDashboard, Phone, PhoneCall, Users } from 'lucide-react';

const SAMPLE_QUEUE_ROWS = [
  {
    id: '#4825',
    customer: 'Sora Takahashi',
    agent: 'Unassigned',
    status: 'Queued',
    statusClass: 'bg-amber-50 text-amber-800 ring-amber-200',
    notes: '1 note',
  },
  {
    id: '#4824',
    customer: 'Devon Brooks',
    agent: 'Unassigned',
    status: 'Queued',
    statusClass: 'bg-amber-50 text-amber-800 ring-amber-200',
    notes: '1 note',
  },
  {
    id: '#4821',
    customer: 'Maya Lin',
    agent: 'Marcus Vance',
    status: 'In Progress',
    statusClass: 'bg-blue-50 text-blue-700 ring-blue-200',
    notes: '2 notes',
  },
  {
    id: '#4820',
    customer: "Liam O'Connor",
    agent: 'Elena Rostova',
    status: 'Completed',
    statusClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    notes: '1 note',
  },
];

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, active: false },
  { label: 'Calls', icon: PhoneCall, active: true },
  { label: 'Customers', icon: Users, active: false },
  { label: 'Agents', icon: Headset, active: false },
];

/**
 * Crisp desktop preview reflecting the actual CallFlow Operations Console layout.
 * Displays explicitly labeled simulated demo data from the client-side sandbox.
 */
export function ConsolePreview() {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
      {/* Preview chrome bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-mono text-[11px] text-slate-600">/calls</span>
          <span className="text-slate-300">|</span>
          <span>Operations Console preview</span>
        </div>
        <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
          Simulated demo data
        </span>
      </div>

      <div className="grid min-h-[340px] xl:grid-cols-[128px_minmax(0,1fr)]">
        {/* Actual AppShell sidebar mirror */}
        <aside className="hidden flex-col border-r border-slate-200 bg-white p-2 xl:flex">
          <div className="flex items-center gap-2 px-2 pb-4 pt-1">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-white">
              <Phone className="h-3.5 w-3.5" />
            </div>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-slate-900">CallFlow</p>
              <p className="text-[11px] text-slate-500">Console</p>
            </div>
          </div>

          <nav aria-label="Console preview navigation" className="space-y-0.5">
            {NAV_ITEMS.map(({ label, icon: Icon, active }) => (
              <div
                key={label}
                className={`flex items-center gap-1.5 rounded-md px-1.5 py-2 text-xs font-medium ${
                  active ? 'bg-brand-50 text-brand-700' : 'text-slate-600'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </nav>

          <div className="mt-auto border-t border-slate-100 px-2 pt-3 text-[11px] text-slate-500">
            <p className="font-medium text-slate-700">Demo Supervisor</p>
            <p>ADMIN</p>
          </div>
        </aside>

        {/* Actual Calls queue view mirror */}
        <div className="min-w-0 bg-slate-50/60 p-4">
          <h3 className="text-base font-semibold text-slate-900">Call Queue</h3>
          <p className="text-xs text-slate-500">9 calls, 6 customers, 5 agents</p>

          {/* Queue summary strip */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {[
              { label: 'Queued', value: '2' },
              { label: 'In progress', value: '1' },
              { label: 'Completed', value: '4' },
              { label: 'Available agents', value: '2 / 5' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-md border border-slate-200 bg-white px-2 py-2"
              >
                <p className="text-[11px] text-slate-500">{stat.label}</p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Queue table mirror */}
          <div className="mt-4 overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-medium text-slate-500">
                <tr>
                  <th className="px-2 py-2">Call</th>
                  <th className="px-2 py-2">Customer</th>
                  <th className="hidden px-2 py-2 lg:table-cell">Assigned agent</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="hidden px-2 py-2 text-right xl:table-cell">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_QUEUE_ROWS.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-2 py-2.5 font-mono text-[11px] font-medium text-slate-700">
                      {row.id}
                    </td>
                    <td className="px-2 py-2.5">
                      <p className="font-medium text-slate-900">{row.customer}</p>
                    </td>
                    <td className="hidden px-2 py-2.5 text-slate-600 lg:table-cell">
                      {row.agent}
                    </td>
                    <td className="px-2 py-2.5">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${row.statusClass}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="hidden px-2 py-2.5 text-right text-slate-500 xl:table-cell">
                      {row.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
