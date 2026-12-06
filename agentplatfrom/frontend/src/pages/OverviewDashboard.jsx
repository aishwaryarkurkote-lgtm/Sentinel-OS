import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Bot,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Swords,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { sentinelApi } from "../api/client";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";

export default function OverviewDashboard({ refreshKey, onAuthError }) {
  const [stats, setStats] = useState(null);
  const [monitoring, setMonitoring] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      sentinelApi.getStats(),
      sentinelApi.getMonitoring(),
      sentinelApi.listAuditLogs({ limit: 8 }),
    ])
      .then(([s, m, logs]) => {
        if (!active) return;
        setStats(s);
        setMonitoring(m);
        setEvents(logs);
      })
      .catch((err) => {
        if (active) onAuthError?.(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey, onAuthError]);

  const byTool = monitoring?.by_tool || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Registered Agents"
          value={loading ? "—" : stats?.registered_agents ?? 0}
          subtitle={`${stats?.active_agents ?? 0} active`}
          icon={Bot}
          accent="blue"
        />
        <StatCard
          title="Total Tool Requests"
          value={loading ? "—" : stats?.total_tool_requests ?? 0}
          subtitle="Routed via PEP gateway"
          icon={Activity}
          accent="purple"
        />
        <StatCard
          title="Allowed Requests"
          value={loading ? "—" : stats?.allowed_requests ?? 0}
          subtitle="Verified & executed"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Blocked Requests"
          value={loading ? "—" : stats?.blocked_requests ?? 0}
          subtitle="Denied by RBAC / Risk"
          icon={ShieldAlert}
          accent="rose"
        />
        <StatCard
          title="Pending Approvals"
          value={loading ? "—" : stats?.pending_approvals ?? 0}
          subtitle="Awaiting human review"
          icon={Clock}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="cyber-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Tool Execution Decisions</h3>
              <p className="text-xs text-slate-400">
                Real-time breakdown of allowed, blocked, and paused calls by tool
              </p>
            </div>
            <Link
              to="/monitoring"
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Deep Telemetry →
            </Link>
          </div>

          {byTool.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 text-center">
              <ShieldCheck className="h-8 w-8 text-slate-600" />
              <p className="mt-2 text-sm text-slate-400">No tool executions recorded yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Register an agent or run the Attack Simulation Lab to generate live telemetry.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byTool}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2942" />
                  <XAxis dataKey="tool_name" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0A1020",
                      borderColor: "#1E2942",
                      borderRadius: "8px",
                      color: "#F8FAFC",
                    }}
                  />
                  <Bar dataKey="allowed" name="Allowed" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="denied" name="Blocked" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pending HITL" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="cyber-card flex flex-col justify-between p-5">
          <div>
            <h3 className="text-sm font-semibold text-white">Security Gateway Posture</h3>
            <p className="mt-1 text-xs text-slate-400">
              Deterministic PDP/PEP enforcement guarantees
            </p>
            <ul className="mt-4 space-y-3 text-xs">
              <li className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2">
                <span className="text-slate-300">API Key Storage</span>
                <span className="font-mono text-emerald-300">SHA-256 Hashed</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2">
                <span className="text-slate-300">Authorization Engine</span>
                <span className="font-mono text-blue-300">Deterministic RBAC</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2">
                <span className="text-slate-300">Workspace Jail</span>
                <span className="font-mono text-violet-300">protected/* Locked</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2">
                <span className="text-slate-300">Approval Anti-Replay</span>
                <span className="font-mono text-emerald-300">Single-Use Hash</span>
              </li>
            </ul>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              to="/agents"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
            >
              <Bot className="h-3.5 w-3.5" />
              Manage Agents
            </Link>
            <Link
              to="/simulation"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-300 hover:bg-violet-500/20"
            >
              <Swords className="h-3.5 w-3.5" />
              Attack Lab
            </Link>
          </div>
        </div>
      </div>

      <div className="cyber-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Recent Security Events</h3>
            <p className="text-xs text-slate-400">Latest immutable entries from SQLite audit_logs</p>
          </div>
          <Link to="/audit" className="text-xs font-medium text-blue-400 hover:text-blue-300">
            View Full Audit Trail →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Timestamp</th>
                <th className="px-5 py-3 font-medium">Agent</th>
                <th className="px-5 py-3 font-medium">Event</th>
                <th className="px-5 py-3 font-medium">Resource</th>
                <th className="px-5 py-3 font-medium">Decision</th>
                <th className="px-5 py-3 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No security events recorded yet.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-800/25">
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-slate-400">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-200">
                      {ev.agent_name || "System"}
                    </td>
                    <td className="px-5 py-3 font-mono text-blue-300">{ev.event_type}</td>
                    <td className="px-5 py-3 font-mono text-slate-300">{ev.resource || "—"}</td>
                    <td className="px-5 py-3">
                      <StatusBadge value={ev.decision} />
                    </td>
                    <td className="max-w-md truncate px-5 py-3 text-slate-300">{ev.reason}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
