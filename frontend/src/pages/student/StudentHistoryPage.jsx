import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, ArrowRight, Compass } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import api from '../../services/api';

const StudentHistoryPage = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/attempts/my-history')
      .then(({ data }) => setAttempts(data.attempts || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Quiz History"
      subtitle="Review all your previous quiz attempts and detailed explanations."
    >
      {loading ? (
        <LoadingSpinner label="Loading attempt history..." />
      ) : attempts.length === 0 ? (
        <EmptyState
          icon={History}
          title="No quiz attempts yet"
          description="Once you complete a quiz, your scores, dates, and full answer reviews will appear here."
          action={
            <Link to="/student/quizzes" className="btn-primary">
              <Compass className="h-4 w-4" /> Browse Quizzes
            </Link>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Quiz</th>
                  <th className="px-6 py-3.5">Subject</th>
                  <th className="px-6 py-3.5">Difficulty</th>
                  <th className="px-6 py-3.5">Correct / Total</th>
                  <th className="px-6 py-3.5">Marks</th>
                  <th className="px-6 py-3.5">Percentage</th>
                  <th className="px-6 py-3.5">Completed</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.map((a) => (
                  <tr key={a._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {a.quiz?.title || 'Deleted Quiz'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="indigo">{a.quiz?.subject || '—'}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={a.quiz?.difficulty || 'Medium'}>
                        {a.quiz?.difficulty || '—'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {a.correctAnswers} / {a.totalQuestions}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {a.score} / {a.totalMarks}
                    </td>
                    <td className="px-6 py-4">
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
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(a.completedAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/student/results/${a._id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                      >
                        Review <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentHistoryPage;
