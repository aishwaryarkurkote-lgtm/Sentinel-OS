import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { sentinelApi } from "../api/client";
import StatusBadge from "../components/StatusBadge";

const RISK_COLORS = {
  LOW: "#10B981",
  MEDIUM: "#F59E0B",
  HIGH: "#F43F5E",
};

export default function SecurityMonitoring({ refreshKey, onAuthError }) {
  const [monitoring, setMonitoring] = useState(null);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    Promise.all([sentinelApi.getMonitoring(), sentinelApi.listToolRequests(30)])
      .then(([m, reqs]) => {
        setMonitoring(m);
        setRequests(reqs);
      })
      .catch((err) => onAuthError?.(err));
  }, [refreshKey]);

  const riskDist = (monitoring?.risk_distribution || []).filter((d) => d.value > 0);
  const byAgent = monitoring?.by_agent || [];
  const timeline = monitoring?.timeline || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="cyber-card p-5">
          <h3 className="text-sm font-semibold text-white">Risk Classification Split</h3>
          <p className="text-xs text-slate-400">Deterministic LOW / MEDIUM / HIGH distribution</p>
          {riskDist.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-slate-500">
              No requests evaluated yet.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDist}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {riskDist.map((entry) => (
                      <Cell key={entry.name} fill={RISK_COLORS[entry.name] || "#3B82F6"} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0A1020",
                      borderColor: "#1E2942",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-2 flex justify-center gap-4 text-xs">
            {["LOW", "MEDIUM", "HIGH"].map((level) => (
              <span key={level} className="flex items-center gap-1.5 text-slate-300">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: RISK_COLORS[level] }}
                />
                {level}
              </span>
            ))}
          </div>
        </div>

        <div className="cyber-card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-white">Activity by Agent</h3>
          <p className="text-xs text-slate-400">Allowed vs. blocked tool requests per agent</p>
          {byAgent.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-500">
              No agent traffic recorded yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byAgent}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2942" />
                  <XAxis dataKey="agent_name" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0A1020",
                      borderColor: "#1E2942",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="allowed" name="Allowed" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="denied" name="Blocked" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {timeline.length > 0 && (
        <div className="cyber-card p-5">
          <h3 className="text-sm font-semibold text-white">Gateway Traffic Timeline (UTC HH:MM)</h3>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2942" />
                <XAxis dataKey="bucket" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A1020",
                    borderColor: "#1E2942",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="allowed" name="Executed" stackId="a" fill="#10B981" />
                <Bar dataKey="pending" name="Pending HITL" stackId="a" fill="#F59E0B" />
                <Bar dataKey="denied" name="Blocked" stackId="a" fill="#F43F5E" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="cyber-card overflow-hidden">
        <div className="border-b border-slate-800/80 px-5 py-4">
          <h3 className="text-sm font-semibold text-white">PEP Tool Execution Stream</h3>
          <p className="text-xs text-slate-400">
            Every tool invocation routed through Policy Enforcement Point
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-5 py-3 font-medium">Agent</th>
                <th className="px-5 py-3 font-medium">Tool</th>
                <th className="px-5 py-3 font-medium">Resource</th>
                <th className="px-5 py-3 font-medium">Risk</th>
                <th className="px-5 py-3 font-medium">Outcome</th>
                <th className="px-5 py-3 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    No tool requests recorded yet.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-800/25">
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-slate-400">
                      {new Date(req.created_at).toLocaleTimeString()}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-200">{req.agent_name}</td>
                    <td className="px-5 py-3 font-mono text-violet-300">{req.tool_name}</td>
                    <td className="px-5 py-3 font-mono text-slate-300">{req.resource || "—"}</td>
                    <td className="px-5 py-3">
                      <StatusBadge value={req.risk_level} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge value={req.execution_status} />
                    </td>
                    <td className="max-w-md truncate px-5 py-3 text-slate-300">{req.reason}</td>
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
