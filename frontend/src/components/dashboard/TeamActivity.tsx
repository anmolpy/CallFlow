import { ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AgentPerformance, CallSummary } from '../../types/api';
import { AGENT_AVAILABILITY_META, CALL_STATUS_META, formatDateTime, formatDuration, formatPercent } from '../../utils/format';
import { Avatar, Badge, Card, EmptyState } from '../ui';

export function ActiveQueue({ calls, count }: { calls: CallSummary[]; count: number }) {
  return (
    <Card title="Active queue" className="active-queue"
      action={<Link className="text-link" to="/calls">View all <ArrowRight size={15} /></Link>}>
      {calls.length === 0 ? (
        <EmptyState
          title={count ? `${count} active ${count === 1 ? 'call' : 'calls'}` : 'Your queue is clear'}
          description={count ? 'Open the call queue to see details.' : 'New calls will appear here as they come in.'}
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {calls.map((call) => {
            const meta = CALL_STATUS_META[call.status];
            return (
              <li key={call.id} className="queue-item">
                <Avatar name={call.customerName} />
                <div>
                  <Link className="font-semibold hover:text-brand-600" to={`/customers/${call.customerId}`}>
                    {call.customerName}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">{formatDateTime(call.createdAt)}</p>
                </div>
                <span className="queue-agent text-slate-600">{call.agentName ?? 'Unassigned'}</span>
                <Badge tone={meta.tone}>{meta.label}</Badge>
                <Link className="text-link" to={`/calls/${call.id}`} aria-label={`Open call #${call.id}`}>
                  #{call.id} <ChevronRight size={16} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export function AgentPerformanceTable({ agents }: { agents: AgentPerformance[] }) {
  return (
    <Card title="Agent performance" className="performance"
      action={<Link to="/agents" className="text-link">Manage agents <ArrowRight size={15} /></Link>}>
      {!agents.length ? (
        <EmptyState title="No agent metrics available" description="Assign calls to agents to see their results here." />
      ) : (
        <table>
          <thead>
            <tr>
              <th>Agent</th><th>Availability</th><th>Calls</th><th>Completed</th>
              <th>Missed</th><th>Completion rate</th><th>Avg. duration</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent) => {
              const availability = AGENT_AVAILABILITY_META[agent.availabilityStatus];
              return (
                <tr key={agent.agentId}>
                  <td>
                    <div className="person">
                      <Avatar name={agent.agentName} />
                      <div>
                        <p className="font-semibold">{agent.agentName}</p>
                        <p className="text-xs text-slate-500">{agent.email}</p>
                      </div>
                    </div>
                  </td>
                  <td><Badge tone={availability.tone}>{availability.label}</Badge></td>
                  <td data-label="Calls">{agent.totalCalls.toLocaleString()}</td>
                  <td data-label="Completed">{agent.completedCalls.toLocaleString()}</td>
                  <td data-label="Missed">{agent.missedCalls.toLocaleString()}</td>
                  <td data-label="Completion rate">{formatPercent(agent.completedCalls, agent.totalCalls)}</td>
                  <td data-label="Avg. duration">{formatDuration(agent.averageDurationSeconds)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Card>
  );
}
