export default function StatCard({ title, value, subtitle, icon: Icon, accent = "blue" }) {
  const accentMap = {
    blue: "from-blue-500/20 to-indigo-500/5 border-blue-500/25 text-blue-400",
    purple: "from-violet-500/20 to-fuchsia-500/5 border-violet-500/25 text-violet-400",
    emerald: "from-emerald-500/20 to-teal-500/5 border-emerald-500/25 text-emerald-400",
    rose: "from-rose-500/20 to-pink-500/5 border-rose-500/25 text-rose-400",
    amber: "from-amber-500/20 to-orange-500/5 border-amber-500/25 text-amber-400",
  };

  return (
    <div className="cyber-card relative overflow-hidden p-5 transition-colors hover:border-slate-700">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-white">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg border bg-gradient-to-br ${accentMap[accent]}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
