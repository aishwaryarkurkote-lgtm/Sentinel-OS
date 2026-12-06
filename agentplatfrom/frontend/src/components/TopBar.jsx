import { Lock, RefreshCw, ShieldCheck } from "lucide-react";

export default function TopBar({ title, onRefresh, onOpenAuth, backendHealthy }) {
  return (
    <header className="flex items-center justify-between border-b border-slate-800/80 bg-[#070B16]/75 px-6 py-4 backdrop-blur-md">
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <p className="text-xs text-slate-400">Let Agents Act. Make Every Action Accountable.</p>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`hidden items-center gap-2 rounded-full border px-3 py-1 text-xs sm:flex ${
            backendHealthy
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-300"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {backendHealthy ? "Kernel Online" : "Kernel Unreachable"}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-500/40 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>

        <button
          type="button"
          onClick={onOpenAuth}
          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20"
        >
          <Lock className="h-3.5 w-3.5" />
          Admin Auth
        </button>
      </div>
    </header>
  );
}
