import { useEffect, useState } from "react";
import { Save, Shield } from "lucide-react";
import { sentinelApi } from "../api/client";

export default function Settings({ onAuthError }) {
  const [settings, setSettings] = useState(null);
  const [ttl, setTtl] = useState(300);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    sentinelApi
      .getSettings()
      .then((data) => {
        setSettings(data);
        setTtl(data.approval_ttl_seconds);
      })
      .catch((err) => onAuthError?.(err));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSavedMsg("");
    setError("");
    try {
      const updated = await sentinelApi.updateSettings(ttl);
      setSettings(updated);
      setSavedMsg("Approval TTL policy updated and logged to audit trail.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="cyber-card p-6">
        <div className="flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-blue-400" />
          <h3 className="text-base font-semibold text-white">Runtime Policy Configuration</h3>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Tune Human-in-the-Loop expiration windows stored in SQLite.
        </p>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Approval Expiration TTL (seconds)
            </label>
            <input
              type="number"
              min={10}
              max={86400}
              value={ttl}
              onChange={(e) => setTtl(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Pending or unconsumed approvals automatically expire after this window.
            </p>
          </div>

          {savedMsg && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              {savedMsg}
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Save className="h-4 w-4" />
            Save Security Policy
          </button>
        </form>
      </div>

      <div className="cyber-card p-6">
        <h3 className="text-base font-semibold text-white">Security Kernel Guarantees</h3>
        <p className="mt-1 text-xs text-slate-400">Live posture reported by FastAPI backend</p>

        <dl className="mt-5 space-y-3 text-xs">
          <div className="flex justify-between rounded-lg border border-slate-800 bg-obsidian px-4 py-2.5">
            <dt className="text-slate-400">Workspace Jail Root</dt>
            <dd className="max-w-[260px] truncate font-mono text-slate-200">
              {settings?.workspace_dir || "—"}
            </dd>
          </div>
          <div className="flex justify-between rounded-lg border border-slate-800 bg-obsidian px-4 py-2.5">
            <dt className="text-slate-400">Protected Paths</dt>
            <dd className="font-mono text-rose-300">
              {(settings?.protected_paths || []).join(", ") || "protected/*"}
            </dd>
          </div>
          <div className="flex justify-between rounded-lg border border-slate-800 bg-obsidian px-4 py-2.5">
            <dt className="text-slate-400">Key Verification</dt>
            <dd className="font-mono text-emerald-300">{settings?.api_key_hashing || "—"}</dd>
          </div>
          <div className="flex justify-between rounded-lg border border-slate-800 bg-obsidian px-4 py-2.5">
            <dt className="text-slate-400">LLM in Authorization Loop</dt>
            <dd className="font-mono text-emerald-300">
              {settings?.llm_in_authorization_loop ? "Yes" : "Disabled (Deterministic)"}
            </dd>
          </div>
          <div className="flex justify-between rounded-lg border border-slate-800 bg-obsidian px-4 py-2.5">
            <dt className="text-slate-400">Anti-Replay & Path Jail</dt>
            <dd className="font-mono text-blue-300">
              {settings?.anti_replay_enabled && settings?.path_traversal_protection
                ? "Active"
                : "Inactive"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="cyber-card border-violet-500/30 p-6 lg:col-span-2">
        <h3 className="text-base font-semibold text-white">
          Model Context Protocol (MCP) Agent Interoperability
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Connect any MCP-compatible AI agent (Claude Desktop, Cursor, or Python SDK clients) through{" "}
          <code className="text-violet-300">backend/app/mcp_server.py</code>. All MCP tools route through the same PDP/PEP gateway.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-800 bg-obsidian p-4 font-mono text-xs text-slate-300">
{`{
  "mcpServers": {
    "sentinel-os": {
      "command": "backend/.venv/Scripts/python.exe",
      "args": ["-m", "app.mcp_server"],
      "env": {
        "PYTHONPATH": "backend",
        "SENTINEL_AGENT_KEY": "<YOUR_ONE_TIME_AGENT_API_KEY>"
      }
    }
  }
}`}
        </pre>
      </div>
    </div>
  );
}
