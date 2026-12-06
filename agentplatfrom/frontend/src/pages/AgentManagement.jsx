import { useEffect, useState } from "react";
import {
  Bot,
  Check,
  Copy,
  KeyRound,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import { sentinelApi } from "../api/client";
import StatusBadge from "../components/StatusBadge";

const ROLES = [
  { value: "researcher", label: "Researcher (Read-Only Public + Calc)" },
  { value: "developer", label: "Developer (Public Read + Sandbox R/W + Calc)" },
  { value: "operator", label: "Operator (Sandbox R/W/Delete + Public R/W)" },
  { value: "auditor", label: "Auditor (Read-Only Public & Sandbox)" },
  { value: "custom", label: "Custom (Zero Permissions Default)" },
];

export default function AgentManagement({ refreshKey, onDataChanged, onAuthError }) {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    role: "researcher",
    description: "",
    apply_role_defaults: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [issuedKeyModal, setIssuedKeyModal] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadAgents = () => {
    setLoading(true);
    sentinelApi
      .listAgents()
      .then((data) => {
        setAgents(data);
        setError("");
      })
      .catch((err) => {
        setError(err.message);
        onAuthError?.(err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAgents();
  }, [refreshKey]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await sentinelApi.registerAgent(form);
      setIssuedKeyModal({
        agentName: res.agent.name,
        agentId: res.agent.id,
        apiKey: res.api_key,
        warning: res.warning,
      });
      setForm({ name: "", role: "researcher", description: "", apply_role_defaults: true });
      setShowRegister(false);
      loadAgents();
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeToggle = async (agent) => {
    try {
      if (agent.status === "ACTIVE") {
        await sentinelApi.revokeAgent(agent.id);
      } else {
        await sentinelApi.activateAgent(agent.id);
      }
      loadAgents();
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRotateKey = async (agent) => {
    try {
      const res = await sentinelApi.rotateAgentKey(agent.id);
      setIssuedKeyModal({
        agentName: agent.name,
        agentId: agent.id,
        apiKey: res.api_key,
        warning: res.warning,
      });
      loadAgents();
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const copyKey = () => {
    if (!issuedKeyModal?.apiKey) return;
    navigator.clipboard.writeText(issuedKeyModal.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white">Registered AI Agents</h3>
          <p className="text-xs text-slate-400">
            Provision identities, issue SHA-256 hashed API keys, and revoke compromised agents.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRegister((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-glow hover:from-blue-500 hover:to-violet-500"
        >
          <Plus className="h-4 w-4" />
          Register AI Agent
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
          {error}
        </div>
      )}

      {showRegister && (
        <form onSubmit={handleRegister} className="cyber-card border-blue-500/30 p-5">
          <h4 className="text-sm font-semibold text-white">New Agent Identity</h4>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">Agent Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Research Agent"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">RBAC Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Purpose of this autonomous agent"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={form.apply_role_defaults}
                onChange={(e) => setForm({ ...form, apply_role_defaults: e.target.checked })}
                className="rounded border-slate-700 bg-obsidian text-blue-500"
              />
              Apply least-privilege role defaults immediately
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowRegister(false)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                {submitting ? "Provisioning..." : "Generate Identity & API Key"}
              </button>
            </div>
          </div>
        </form>
      )}

      {issuedKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="cyber-card w-full max-w-lg border-emerald-500/40 p-6 shadow-glow">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/15">
                <KeyRound className="h-5 w-5 text-emerald-300" />
              </div>
              <div>
                <h4 className="text-base font-semibold text-white">
                  API Key Issued — {issuedKeyModal.agentName}
                </h4>
                <p className="font-mono text-xs text-slate-400">{issuedKeyModal.agentId}</p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              {issuedKeyModal.warning}
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-700 bg-obsidian p-3">
              <code className="flex-1 break-all font-mono text-xs text-emerald-300">
                {issuedKeyModal.apiKey}
              </code>
              <button
                type="button"
                onClick={copyKey}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setIssuedKeyModal(null)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Done (Key Saved)
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="cyber-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Agent</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Key Prefix</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Last Authenticated</th>
                <th className="px-5 py-3 text-right font-medium">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    Loading registered agents...
                  </td>
                </tr>
              ) : agents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    No agents registered yet. Click &ldquo;Register AI Agent&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                agents.map((ag) => (
                  <tr key={ag.id} className="hover:bg-slate-800/25">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Bot className="h-4 w-4 text-blue-400" />
                        <div>
                          <div className="font-medium text-white">{ag.name}</div>
                          <div className="font-mono text-[11px] text-slate-500">{ag.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono uppercase text-violet-300">{ag.role}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-300">{ag.api_key_prefix}…</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={ag.status} />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-400">
                      {ag.last_seen_at ? new Date(ag.last_seen_at).toLocaleString() : "Never"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleRotateKey(ag)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:border-blue-500/40"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Rotate Key
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRevokeToggle(ag)}
                          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-medium ${
                            ag.status === "ACTIVE"
                              ? "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                          }`}
                        >
                          {ag.status === "ACTIVE" ? (
                            <>
                              <ShieldOff className="h-3 w-3" />
                              Revoke
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3 w-3" />
                              Activate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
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
