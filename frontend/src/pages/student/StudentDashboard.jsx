import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  TrendingUp,
  Trophy,
  CheckCircle2,
  ArrowRight,
  Radio,
  Compass,
  Clock,
  BarChart3,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import QuizCard from '../../components/quiz/QuizCard';
import { ScoreTrendChart, SubjectBarChart } from '../../components/charts/PerformanceCharts';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/attempts/student-dashboard');
        setData(res.data);
      } catch (err) {
        setError(err.friendlyMessage || 'Could not load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'}!`}
      subtitle="Track your progress, explore quizzes, and beat your personal best."
      actions={
        <Link to="/join" className="btn-secondary py-2 text-xs sm:text-sm">
          <Radio className="h-4 w-4 text-purple-600" />
          Join Live
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Quizzes Attempted"
              value={data.stats.totalAttempted}
              subtitle="Total submissions"
              icon={Target}
              accent="indigo"
            />
            <StatCard
              title="Average Score"
              value={`${data.stats.averageScore}%`}
              subtitle="Overall accuracy"
              icon={TrendingUp}
              accent="purple"
            />
            <StatCard
              title="Best Score"
              value={`${data.stats.bestScore}%`}
              subtitle="Personal record"
              icon={Trophy}
              accent="amber"
            />
            <StatCard
              title="Completed Quizzes"
              value={data.stats.completedQuizzes}
              subtitle="Unique quizzes mastered"
              icon={CheckCircle2}
              accent="emerald"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Performance Trend</h3>
                  <p className="text-xs text-slate-500">Your scores across recent attempts</p>
                </div>
                <BarChart3 className="h-5 w-5 text-indigo-500" />
              </div>
              {data.progressData.length > 0 ? (
                <ScoreTrendChart data={data.progressData} />
              ) : (
                <EmptyState
                  icon={TrendingUp}
                  title="No attempts yet"
                  description="Take your first quiz to see your score progression chart."
                />
              )}
            </div>

            <div className="card p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Subject Mastery</h3>
                  <p className="text-xs text-slate-500">Average score grouped by subject</p>
                </div>
                <Compass className="h-5 w-5 text-purple-500" />
              </div>
              {data.subjectData.length > 0 ? (
                <SubjectBarChart data={data.subjectData} />
              ) : (
                <EmptyState
                  icon={BarChart3}
                  title="No subject data yet"
                  description="Complete quizzes across subjects to compare your mastery."
                />
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Recent Quiz Activities</h3>
                <p className="text-xs text-slate-500">Your latest evaluated quiz submissions</p>
              </div>
              <Link
                to="/student/history"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {data.recentActivities.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Clock}
                  title="No recent activity"
                  description="Start a quiz below and your results will appear here immediately."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Quiz</th>
                      <th className="px-6 py-3">Subject</th>
                      <th className="px-6 py-3">Score</th>
                      <th className="px-6 py-3">Accuracy</th>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3 text-right">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentActivities.map((att) => (
                      <tr key={att._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-6 py-3.5 font-semibold text-slate-900">
                          {att.quiz?.title || 'Deleted Quiz'}
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant="indigo">{att.quiz?.subject || 'General'}</Badge>
                        </td>
                        <td className="px-6 py-3.5 font-medium text-slate-700">
                          {att.score} / {att.totalMarks}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              att.percentage >= 80
                                ? 'bg-emerald-50 text-emerald-700'
                                : att.percentage >= 50
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {att.percentage}%
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-500">
                          {new Date(att.completedAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to={`/student/results/${att._id}`}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            View Result
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Available Quizzes */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Available Quizzes</h3>
              <Link
                to="/student/quizzes"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                Browse Library <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.availableQuizzes.map((quiz) => (
                <QuizCard key={quiz._id} quiz={quiz} />
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentDashboard;
