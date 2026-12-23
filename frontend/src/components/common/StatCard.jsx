const accentStyles = {
  indigo: 'from-indigo-500 to-indigo-600 shadow-indigo-500/20',
  purple: 'from-purple-500 to-violet-600 shadow-purple-500/20',
  emerald: 'from-emerald-500 to-teal-600 shadow-emerald-500/20',
  amber: 'from-amber-500 to-orange-500 shadow-amber-500/20',
  rose: 'from-rose-500 to-pink-600 shadow-rose-500/20',
  blue: 'from-blue-500 to-indigo-500 shadow-blue-500/20',
};

const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'indigo' }) => {
  const grad = accentStyles[accent] || accentStyles.indigo;
  return (
    <div className="card-hover p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
          {subtitle && <p className="mt-1 text-xs font-medium text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${grad} text-white shadow-lg`}
          >
            <Icon className="h-6 w-6" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
