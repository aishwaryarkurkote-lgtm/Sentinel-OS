import { Fragment, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { sentinelApi } from "../api/client";
import StatusBadge from "../components/StatusBadge";

export default function AuditLogs({ refreshKey, onAuthError }) {
  const [logs, setLogs] = useState([]);
  const [agents, setAgents] = useState([]);
  const [decisionFilter, setDecisionFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState("");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    Promise.all([
      sentinelApi.listAuditLogs({
        agentId: agentFilter || undefined,
        decision: decisionFilter || undefined,
        limit: 200,
      }),
      sentinelApi.listAgents(),
    ])
      .then(([logRows, agentRows]) => {
        setLogs(logRows);
        setAgents(agentRows);
      })
      .catch((err) => onAuthError?.(err));
  }, [refreshKey, decisionFilter, agentFilter]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        (l.agent_name || "").toLowerCase().includes(q) ||
        l.event_type.toLowerCase().includes(q) ||
        (l.resource || "").toLowerCase().includes(q) ||
        l.reason.toLowerCase().includes(q)
    );
  }, [logs, query]);

  return (
    <div className="space-y-5">
      <div className="cyber-card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search event, resource, agent, or reason..."
            className="w-full rounded-lg border border-slate-700 bg-obsidian py-2 pl-9 pr-3 text-xs text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={decisionFilter}
          onChange={(e) => setDecisionFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-obsidian px-3 py-2 text-xs text-white"
        >
          <option value="">All Decisions</option>
          <option value="ALLOW">ALLOW</option>
          <option value="DENY">DENY</option>
          <option value="PENDING">PENDING</option>
          <option value="INFO">INFO</option>
        </select>

        <select
          value={agentFilter}
          onChange={(e) => setAgentFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-obsidian px-3 py-2 text-xs text-white"
        >
          <option value="">All Agents</option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div className="cyber-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">ID</th>
                <th className="px-5 py-3 font-medium">Timestamp</th>
                <th className="px-5 py-3 font-medium">Agent</th>
                <th className="px-5 py-3 font-medium">Event</th>
                <th className="px-5 py-3 font-medium">Action / Resource</th>
                <th className="px-5 py-3 font-medium">Decision</th>
                <th className="px-5 py-3 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <Fragment key={log.id}>
                    <tr
                      onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                      className="cursor-pointer hover:bg-slate-800/30"
                    >
                      <td className="px-5 py-3 font-mono text-slate-500">#{log.id}</td>
                      <td className="whitespace-nowrap px-5 py-3 font-mono text-slate-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-200">
                        {log.agent_name || "System"}
                      </td>
                      <td className="px-5 py-3 font-mono text-blue-300">{log.event_type}</td>
                      <td className="px-5 py-3 font-mono text-slate-300">
                        {log.action ? `${log.action} ` : ""}
                        {log.resource || "—"}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge value={log.decision} />
                      </td>
                      <td className="max-w-md truncate px-5 py-3 text-slate-300">{log.reason}</td>
                    </tr>
                    {expandedId === log.id && (
                      <tr className="bg-obsidian/80">
                        <td colSpan={7} className="px-5 py-3">
                          <div className="space-y-1 text-xs">
                            <p className="text-slate-300">
                              <span className="font-semibold text-slate-400">Full Reason:</span>{" "}
                              {log.reason}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              Metadata: {log.metadata_json}
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
