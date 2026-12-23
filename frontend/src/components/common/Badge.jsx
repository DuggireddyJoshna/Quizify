const variantMap = {
  Easy: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  Hard: 'bg-rose-50 text-rose-700 ring-rose-200',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  inactive: 'bg-rose-50 text-rose-700 ring-rose-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  purple: 'bg-purple-50 text-purple-700 ring-purple-200',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  waiting: 'bg-amber-50 text-amber-700 ring-amber-200',
  question: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  reveal: 'bg-purple-50 text-purple-700 ring-purple-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  student: 'bg-blue-50 text-blue-700 ring-blue-200',
  host: 'bg-purple-50 text-purple-700 ring-purple-200',
  admin: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
};

const Badge = ({ children, variant = 'indigo', className = '' }) => {
  const cls = variantMap[variant] || variantMap.indigo;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${cls} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
