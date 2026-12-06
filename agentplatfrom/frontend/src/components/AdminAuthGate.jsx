import { useState } from "react";
import { KeyRound, ShieldAlert } from "lucide-react";
import { getAdminToken, setAdminToken } from "../api/client";

export default function AdminAuthGate({ open, errorMsg, onAuthenticated, onClose }) {
  const [token, setToken] = useState(getAdminToken());

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setAdminToken(token);
    onAuthenticated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="cyber-card w-full max-w-md border-violet-500/40 p-6 shadow-glow-purple">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-violet-500/40 bg-violet-500/15">
            <KeyRound className="h-5 w-5 text-violet-300" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Control Plane Authentication</h3>
            <p className="text-xs text-slate-400">
              Enter your <code className="text-violet-300">SENTINEL_ADMIN_TOKEN</code> to manage agents & policies.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">Administrator Token</label>
            <input
              type="password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste X-Admin-Token from .env"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-obsidian px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-slate-400">
              Stored only in browser <code className="text-slate-300">sessionStorage</code>; never bundled in source.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-glow hover:from-blue-500 hover:to-violet-500"
            >
              Connect Control Plane
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
