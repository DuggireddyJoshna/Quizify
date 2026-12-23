import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Award, TrendingUp, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import api from '../../services/api';

const HostQuizResultsPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/attempts/quiz/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.friendlyMessage || 'Could not load quiz results.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <DashboardLayout
      title={data ? `Results: ${data.quiz.title}` : 'Student Results'}
      subtitle="Monitor student performance, marks, and accuracy."
    >
      <Link
        to="/host/quizzes"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Quizzes
      </Link>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Attempts" value={data.stats.totalAttempts} icon={CheckCircle2} accent="indigo" />
            <StatCard title="Unique Students" value={data.stats.uniqueStudents} icon={Users} accent="purple" />
            <StatCard title="Average Score" value={`${data.stats.averagePercentage}%`} icon={TrendingUp} accent="emerald" />
            <StatCard title="Highest Score" value={`${data.stats.highestPercentage}%`} icon={Award} accent="amber" />
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-slate-100 px-6 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">Student Submissions</h3>
                <div className="flex items-center gap-2">
                  <Badge variant="indigo">{data.quiz.subject}</Badge>
                  <Badge variant={data.quiz.difficulty}>{data.quiz.difficulty}</Badge>
                </div>
              </div>
            </div>

            {data.attempts.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Users}
                  title="No student submissions yet"
                  description="Once students take this quiz, their ranked scores will appear here."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Rank</th>
                      <th className="px-6 py-3">Student</th>
                      <th className="px-6 py-3">Correct / Total</th>
                      <th className="px-6 py-3">Marks</th>
                      <th className="px-6 py-3">Percentage</th>
                      <th className="px-6 py-3">Time Taken</th>
                      <th className="px-6 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.attempts.map((a, idx) => (
                      <tr key={a._id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-extrabold text-slate-600">#{idx + 1}</td>
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-slate-900">{a.student?.name}</p>
                          <p className="text-xs text-slate-400">{a.student?.email}</p>
                        </td>
                        <td className="px-6 py-3.5">
                          {a.correctAnswers} / {a.totalQuestions}
                        </td>
                        <td className="px-6 py-3.5 font-medium">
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
                          {Math.floor(a.timeTaken / 60)}m {a.timeTaken % 60}s
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to={`/student/results/${a._id}`}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            View Sheet
                          </Link>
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

export default HostQuizResultsPage;
