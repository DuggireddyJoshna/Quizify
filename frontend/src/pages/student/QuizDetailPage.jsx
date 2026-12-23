import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  HelpCircle,
  Award,
  ArrowLeft,
  Play,
  Trophy,
  AlertCircle,
  User,
  Repeat,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const QuizDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [meta, setMeta] = useState({ myAttemptsCount: 0, canAttempt: true });
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [quizRes, lbRes] = await Promise.all([
          api.get(`/quizzes/${id}`),
          api.get(`/quizzes/${id}/leaderboard`),
        ]);
        setQuiz(quizRes.data.quiz);
        setMeta({
          myAttemptsCount: quizRes.data.myAttemptsCount || 0,
          canAttempt: quizRes.data.canAttempt !== false,
        });
        setLeaderboard(lbRes.data.leaderboard || []);
      } catch (err) {
        setError(err.friendlyMessage || 'Quiz not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  return (
    <DashboardLayout title="Quiz Details" subtitle="Review instructions and start when ready.">
      <Link
        to="/student/quizzes"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Quizzes
      </Link>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="indigo">{quiz.subject}</Badge>
                <Badge variant="purple">{quiz.category}</Badge>
                <Badge variant={quiz.difficulty}>{quiz.difficulty}</Badge>
              </div>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {quiz.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {quiz.description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Questions', value: quiz.questions?.length || 0, icon: HelpCircle, color: 'text-indigo-600' },
                  { label: 'Duration', value: `${quiz.duration} min`, icon: Clock, color: 'text-purple-600' },
                  { label: 'Total Marks', value: quiz.totalMarks, icon: Award, color: 'text-amber-600' },
                  {
                    label: 'Attempts',
                    value: quiz.attemptLimit === 0 ? 'Unlimited' : `${meta.myAttemptsCount}/${quiz.attemptLimit}`,
                    icon: Repeat,
                    color: 'text-emerald-600',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
                      <Icon className={`h-5 w-5 ${item.color}`} />
                      <p className="mt-2 text-lg font-extrabold text-slate-900">{item.value}</p>
                      <p className="text-xs font-medium text-slate-500">{item.label}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-2xl bg-indigo-50/70 p-4 border border-indigo-100 text-sm text-indigo-900">
                <p className="font-bold">Instructions</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-indigo-800 sm:text-sm">
                  <li>The countdown timer begins immediately once you click Start Quiz.</li>
                  <li>You can navigate freely between questions and change your answers before submitting.</li>
                  <li>The quiz will auto-submit when time runs out.</li>
                  <li>Correct answers and explanations are revealed right after submission.</li>
                </ul>
              </div>

              {!meta.canAttempt && (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>You have reached the maximum allowed attempts ({quiz.attemptLimit}) for this quiz.</span>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-2.5 text-sm text-slate-600">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Created by</p>
                    <p className="font-semibold text-slate-800">{quiz.createdBy?.name || 'Educator'}</p>
                  </div>
                </div>
                <button
                  disabled={!meta.canAttempt}
                  onClick={() => navigate(`/student/quizzes/${quiz._id}/attempt`)}
                  className="btn-primary px-7 py-3 text-base"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Start Quiz Now
                </button>
              </div>
            </div>
          </div>

          {/* Quiz Leaderboard */}
          <div className="card p-6 h-fit">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-bold text-slate-900">Top Performers</h3>
            </div>
            {leaderboard.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No attempts yet. Be the first on the leaderboard!
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {leaderboard.slice(0, 8).map((entry) => (
                  <div
                    key={entry.studentId}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                          entry.rank === 1
                            ? 'bg-amber-400 text-amber-950'
                            : entry.rank === 2
                            ? 'bg-slate-300 text-slate-800'
                            : entry.rank === 3
                            ? 'bg-orange-300 text-orange-950'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {entry.rank}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{entry.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {entry.score}/{entry.totalMarks} marks
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-indigo-700">{entry.percentage}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default QuizDetailPage;
