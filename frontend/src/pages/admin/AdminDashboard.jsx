import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  BookOpen,
  Activity,
  BarChart3,
  ArrowRight,
  PieChart as PieIcon,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  SubjectBarChart,
  DistributionPieChart,
  CHART_COLORS,
} from '../../components/charts/PerformanceCharts';
import api from '../../services/api';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.friendlyMessage || 'Could not load admin statistics.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Administrator Console"
      subtitle="Platform-wide analytics, host management, and activity monitoring."
      actions={
        <Link to="/admin/hosts" className="btn-primary py-2 text-xs sm:text-sm">
          <ShieldCheck className="h-4 w-4" /> Manage Hosts
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading platform statistics..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Registered Students"
              value={data.stats.totalStudents}
              subtitle="Active learner accounts"
              icon={Users}
              accent="blue"
            />
            <StatCard
              title="Educator Hosts"
              value={data.stats.totalHosts}
              subtitle={`${data.stats.activeHosts} active hosts`}
              icon={ShieldCheck}
              accent="purple"
            />
            <StatCard
              title="Total Quizzes"
              value={data.stats.totalQuizzes}
              subtitle={`${data.stats.totalLiveGames} live rooms hosted`}
              icon={BookOpen}
              accent="indigo"
            />
            <StatCard
              title="Quiz Attempts"
              value={data.stats.totalAttempts}
              subtitle={`Platform avg: ${data.stats.averageScore}%`}
              icon={Activity}
              accent="emerald"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Quiz Activity (Last 7 Days)</h3>
                  <p className="text-xs text-slate-500">Daily student submissions</p>
                </div>
                <BarChart3 className="h-5 w-5 text-indigo-500" />
              </div>
              {data.dailyAttempts.length > 0 ? (
                <SubjectBarChart data={data.dailyAttempts} xKey="date" dataKey="attempts" unit="" />
              ) : (
                <EmptyState
                  icon={BarChart3}
                  title="No recent attempts"
                  description="Daily attempt volume will appear as students take quizzes."
                />
              )}
            </div>

            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Quizzes by Subject</h3>
                  <p className="text-xs text-slate-500">Library content distribution</p>
                </div>
                <PieIcon className="h-5 w-5 text-purple-500" />
              </div>
              {data.subjectDistribution.length > 0 ? (
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
                  <DistributionPieChart data={data.subjectDistribution} />
                  <div className="space-y-2">
                    {data.subjectDistribution.map((s, idx) => (
                      <div key={s.name} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-slate-700">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                          />
                          {s.name}
                        </span>
                        <span className="font-bold text-slate-900">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyState icon={PieIcon} title="No quizzes yet" description="Subject breakdown will populate automatically." />
              )}
            </div>
          </div>

          {/* Activity Monitor Table */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Live Quiz Activity Monitor</h3>
                <p className="text-xs text-slate-500">Most recent quiz attempts platform-wide</p>
              </div>
              <Link
                to="/admin/quizzes"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                All Quizzes <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {data.recentActivities.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No quiz activity recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Student</th>
                      <th className="px-6 py-3">Quiz</th>
                      <th className="px-6 py-3">Subject</th>
                      <th className="px-6 py-3">Score</th>
                      <th className="px-6 py-3">Completed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentActivities.map((a) => (
                      <tr key={a._id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-slate-900">{a.student?.name}</p>
                          <p className="text-xs text-slate-400">{a.student?.email}</p>
                        </td>
                        <td className="px-6 py-3.5 font-medium text-slate-800">{a.quiz?.title}</td>
                        <td className="px-6 py-3.5">
                          <Badge variant="indigo">{a.quiz?.subject}</Badge>
                        </td>
                        <td className="px-6 py-3.5 font-bold text-indigo-700">{a.percentage}%</td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">
                          {new Date(a.completedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
