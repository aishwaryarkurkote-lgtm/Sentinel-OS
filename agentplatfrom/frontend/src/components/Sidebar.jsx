import { NavLink } from "react-router-dom";
import {
  Activity,
  Bot,
  CheckSquare,
  FileText,
  KeyRound,
  LayoutDashboard,
  Settings,
  Shield,
  Swords,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/agents", label: "Agent Management", icon: Bot },
  { to: "/permissions", label: "Permissions", icon: KeyRound },
  { to: "/monitoring", label: "Security Monitoring", icon: Activity },
  { to: "/approvals", label: "Approval Center", icon: CheckSquare },
  { to: "/audit", label: "Audit Logs", icon: FileText },
  { to: "/simulation", label: "Attack Simulation", icon: Swords },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ pendingCount = 0 }) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-800/80 bg-[#070B16]/95">
      <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/40 bg-gradient-to-br from-blue-600/30 to-violet-600/30 shadow-glow">
          <Shield className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-white">SENTINEL OS</h1>
          <p className="text-[11px] text-slate-400">Agent Security Gateway</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "border border-blue-500/30 bg-gradient-to-r from-blue-600/20 to-violet-600/15 text-white shadow-glow"
                  : "border border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4" />
              {label}
            </span>
            {to === "/approvals" && pendingCount > 0 && (
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                {pendingCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            PEP Gateway Enforced
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Deterministic PDP/PEP active. Zero direct tool bypasses.
          </p>
        </div>
      </div>
    </aside>
  );
}
