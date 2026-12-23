import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const CHART_COLORS = ['#4f46e5', '#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

export const ScoreTrendChart = ({ data, dataKey = 'percentage', label = 'Score %' }) => (
  <ResponsiveContainer width="100%" height={260}>
    <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
      <defs>
        <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
          <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
      <YAxis
        domain={[0, 100]}
        tick={{ fontSize: 11, fill: '#64748b' }}
        axisLine={false}
        tickLine={false}
        tickFormatter={(v) => `${v}%`}
      />
      <Tooltip
        contentStyle={{
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
          fontSize: '12px',
        }}
        formatter={(value) => [`${value}%`, label]}
      />
      <Area
        type="monotone"
        dataKey={dataKey}
        stroke="#4f46e5"
        strokeWidth={2.5}
        fill="url(#scoreGrad)"
        activeDot={{ r: 5, fill: '#7c3aed', stroke: '#fff', strokeWidth: 2 }}
      />
    </AreaChart>
  </ResponsiveContainer>
);

export const SubjectBarChart = ({ data, dataKey = 'average', xKey = 'subject', unit = '%' }) => (
  <ResponsiveContainer width="100%" height={260}>
    <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
      <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
      <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
      <Tooltip
        contentStyle={{
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
          fontSize: '12px',
        }}
        formatter={(val) => [`${val}${unit}`, dataKey === 'attempts' ? 'Attempts' : 'Avg Score']}
      />
      <Bar dataKey={dataKey} radius={[8, 8, 0, 0]} maxBarSize={48}>
        {data.map((_, idx) => (
          <Cell key={`bar-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
        ))}
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);

export const DistributionPieChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={260}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={62}
        outerRadius={92}
        paddingAngle={4}
        dataKey="value"
        nameKey="name"
      >
        {data.map((_, idx) => (
          <Cell key={`pie-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
        ))}
      </Pie>
      <Tooltip
        contentStyle={{
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          fontSize: '12px',
        }}
      />
    </PieChart>
  </ResponsiveContainer>
);

export { CHART_COLORS };
