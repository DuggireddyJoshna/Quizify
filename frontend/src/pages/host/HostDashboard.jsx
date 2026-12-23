import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  TrendingUp,
  PlusCircle,
  Radio,
  ArrowRight,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { SubjectBarChart } from '../../components/charts/PerformanceCharts';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const HostDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/quizzes/host-dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.friendlyMessage || 'Could not load host dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title={`Host Studio — ${user?.name?.split(' ')[0] || 'Educator'}`}
      subtitle="Create assessments, host live competitions, and analyze student performance."
      actions={
        <Link to="/host/quizzes/new" className="btn-primary py-2 text-xs sm:text-sm">
          <PlusCircle className="h-4 w-4" /> Create Quiz
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading host analytics..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Quizzes Created"
              value={data.stats.totalQuizzes}
              subtitle="Published assessments"
              icon={BookOpen}
              accent="indigo"
            />
            <StatCard
              title="Total Participants"
              value={data.stats.totalParticipants}
              subtitle="Unique students reached"
              icon={Users}
              accent="purple"
            />
            <StatCard
              title="Total Attempts"
              value={data.stats.totalAttempts}
              subtitle="Completed submissions"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              title="Avg Performance"
              value={`${data.stats.averagePerformance}%`}
              subtitle="Across your quizzes"
              icon={TrendingUp}
              accent="amber"
            />
          </div>

          {/* Charts + Quick Actions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="card p-6 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Quiz Performance Overview</h3>
                  <p className="text-xs text-slate-500">Average student score by quiz</p>
                </div>
                <BarChart3 className="h-5 w-5 text-indigo-500" />
              </div>
              {data.chartData.length > 0 ? (
                <SubjectBarChart data={data.chartData} xKey="name" dataKey="avgScore" unit="%" />
              ) : (
                <EmptyState
                  icon={BarChart3}
                  title="No student results yet"
                  description="Once students attempt your quizzes, performance comparisons will appear here."
                />
              )}
            </div>

            <div className="card flex flex-col justify-between p-6 bg-gradient-to-br from-indigo-600 to-purple-700 text-white border-0">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                  <Radio className="h-6 w-6 text-emerald-300" />
                </div>
                <h3 className="mt-4 text-xl font-extrabold">Launch a Live Quiz</h3>
                <p className="mt-2 text-sm text-indigo-100 leading-relaxed">
                  Engage your classroom in real time with a 6-digit PIN, countdown timer, and instant leaderboard.
                </p>
              </div>
              <div className="mt-6 space-y-2.5">
                <Link
                  to="/host/live"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-md transition hover:bg-indigo-50"
                >
                  Open Live Console <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/host/quizzes/new"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <PlusCircle className="h-4 w-4" /> Build New Quiz
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Quiz Activities */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recent Student Activity</h3>
                <p className="text-xs text-slate-500">Latest submissions across your quizzes</p>
              </div>
              <Link
                to="/host/quizzes"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                Manage Quizzes <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {data.recentActivities.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Users}
                  title="No submissions yet"
                  description="Share your quizzes or start a live session to see student results here."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Student</th>
                      <th className="px-6 py-3">Quiz</th>
                      <th className="px-6 py-3">Score</th>
                      <th className="px-6 py-3">Accuracy</th>
                      <th className="px-6 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentActivities.map((a) => (
                      <tr key={a._id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-slate-900">{a.student?.name}</p>
                          <p className="text-xs text-slate-400">{a.student?.email}</p>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="font-medium text-slate-800">{a.quiz?.title}</span>
                          <div className="mt-0.5">
                            <Badge variant={a.quiz?.difficulty || 'Medium'}>{a.quiz?.difficulty}</Badge>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 font-medium text-slate-700">
                          {a.score} / {a.totalMarks}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              a.percentage >= 80
                                ? 'bg-emerald-50 text-emerald-700'
                                : a.percentage >= 50
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {a.percentage}%
                          </span>
                        </td>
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

export default HostDashboard;
