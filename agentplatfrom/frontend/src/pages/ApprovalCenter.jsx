import { useEffect, useState } from "react";
import { CheckCircle, Clock, ShieldAlert, XCircle } from "lucide-react";
import { sentinelApi } from "../api/client";
import StatusBadge from "../components/StatusBadge";

function formatRemaining(expiresAt) {
  const diffSec = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
  if (diffSec <= 0) return "Expired";
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${mins}m ${secs}s`;
}

export default function ApprovalCenter({ refreshKey, onDataChanged, onAuthError }) {
  const [approvals, setApprovals] = useState([]);
  const [filter, setFilter] = useState("PENDING");
  const [notes, setNotes] = useState({});
  const [error, setError] = useState("");
  const [, setTick] = useState(0);

  const loadApprovals = () => {
    sentinelApi
      .listApprovals(filter === "ALL" ? undefined : filter)
      .then((data) => {
        setApprovals(data);
        setError("");
      })
      .catch((err) => {
        setError(err.message);
        onAuthError?.(err);
      });
  };

  useEffect(() => {
    loadApprovals();
  }, [filter, refreshKey]);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleDecision = async (id, approve) => {
    try {
      if (approve) {
        await sentinelApi.approveRequest(id, notes[id] || "");
      } else {
        await sentinelApi.rejectRequest(id, notes[id] || "");
      }
      loadApprovals();
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white">Human-in-the-Loop Approval Center</h3>
          <p className="text-xs text-slate-400">
            Sensitive mutations pause here. Approvals are cryptographically bound to exact arguments and single-use.
          </p>
        </div>

        <div className="flex rounded-lg border border-slate-800 bg-obsidian p-1 text-xs">
          {["PENDING", "ALL", "APPROVED", "CONSUMED", "REJECTED", "EXPIRED"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                filter === tab
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <ShieldAlert className="h-4 w-4 text-rose-400" />
          {error}
        </div>
      )}

      {approvals.length === 0 ? (
        <div className="cyber-card flex flex-col items-center justify-center py-14 text-center">
          <Clock className="h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-300">
            No {filter === "ALL" ? "" : filter.toLowerCase()} approval requests.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            When an agent requests a sensitive write or delete, it will appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {approvals.map((apr) => (
            <div key={apr.id} className="cyber-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-white">{apr.id}</span>
                    <StatusBadge value={apr.status} />
                    <StatusBadge value={apr.risk_level} />
                  </div>
                  <p className="text-sm font-medium text-slate-200">
                    <span className="text-blue-300">{apr.agent_name}</span> requested{" "}
                    <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-violet-300">
                      {apr.tool_name}
                    </code>{" "}
                    on <code className="font-mono text-xs text-slate-200">{apr.resource}</code>
                  </p>
                  <p className="text-xs text-slate-400">{apr.reason}</p>
                </div>

                <div className="text-right font-mono text-xs text-slate-400">
                  <div>Created: {new Date(apr.created_at).toLocaleTimeString()}</div>
                  {apr.status === "PENDING" && (
                    <div className="mt-1 text-amber-300">
                      Expires in: {formatRemaining(apr.expires_at)}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="rounded-lg border border-slate-800 bg-obsidian p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Bound Arguments
                  </p>
                  <pre className="mt-1 overflow-x-auto font-mono text-xs text-slate-300">
                    {apr.arguments_json}
                  </pre>
                </div>
                <div className="rounded-lg border border-slate-800 bg-obsidian p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    SHA-256 Action Hash (Anti-Tamper)
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-blue-300">{apr.action_hash}</p>
                </div>
              </div>

              {apr.status === "PENDING" && (
                <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
                  <input
                    value={notes[apr.id] || ""}
                    onChange={(e) => setNotes({ ...notes, [apr.id]: e.target.value })}
                    placeholder="Optional reviewer note..."
                    className="min-w-[220px] flex-1 rounded-lg border border-slate-700 bg-obsidian px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleDecision(apr.id, false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(apr.id, true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve Once
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
