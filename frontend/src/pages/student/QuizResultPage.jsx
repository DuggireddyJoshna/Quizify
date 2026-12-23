import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Trophy,
  Clock,
  ArrowLeft,
  RotateCcw,
  Lightbulb,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const optionLabels = ['A', 'B', 'C', 'D'];

const QuizResultPage = () => {
  const { attemptId } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResult = async () => {
      try {
        const res = await api.get(`/attempts/${attemptId}`);
        setData(res.data);
      } catch (err) {
        setError(err.friendlyMessage || 'Could not load quiz result.');
      } finally {
        setLoading(false);
      }
    };
    loadResult();
  }, [attemptId]);

  const backLink =
    user?.role === 'host'
      ? `/host/quizzes`
      : user?.role === 'admin'
      ? `/admin/dashboard`
      : `/student/history`;

  return (
    <DashboardLayout title="Quiz Evaluation Report" subtitle="Instant scoring & detailed answer review.">
      <Link
        to={backLink}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      {loading ? (
        <LoadingSpinner label="Loading evaluation..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Score Hero Banner */}
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 p-6 text-white shadow-xl sm:p-8">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                  <Trophy className="h-3.5 w-3.5 text-amber-300" />
                  {data.attempt.percentage >= 80
                    ? 'Outstanding Performance!'
                    : data.attempt.percentage >= 50
                    ? 'Good Effort — Keep Practicing!'
                    : 'Review & Try Again!'}
                </div>
                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  {data.attempt.quiz?.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-indigo-100">
                  <span>{data.attempt.quiz?.subject}</span>
                  <span>•</span>
                  <span>{data.attempt.quiz?.difficulty}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {Math.floor(data.attempt.timeTaken / 60)}m {data.attempt.timeTaken % 60}s
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl bg-white/15 px-6 py-4 backdrop-blur-md">
                <div className="text-center">
                  <p className="text-4xl font-black">{data.attempt.percentage}%</p>
                  <p className="text-xs font-semibold text-indigo-100">
                    {data.attempt.score} / {data.attempt.totalMarks} marks
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Total Questions', value: data.attempt.totalQuestions, cls: 'bg-white/10' },
                { label: 'Correct', value: data.attempt.correctAnswers, cls: 'bg-emerald-500/25' },
                { label: 'Incorrect', value: data.attempt.incorrectAnswers, cls: 'bg-rose-500/25' },
                { label: 'Unanswered', value: data.attempt.unansweredQuestions, cls: 'bg-amber-500/25' },
              ].map((stat) => (
                <div key={stat.label} className={`rounded-2xl p-4 ${stat.cls}`}>
                  <p className="text-2xl font-extrabold">{stat.value}</p>
                  <p className="text-xs font-medium text-indigo-100">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          {user?.role === 'student' && data.attempt.quiz?._id && (
            <div className="flex flex-wrap gap-3">
              <Link to={`/student/quizzes/${data.attempt.quiz._id}`} className="btn-primary">
                <RotateCcw className="h-4 w-4" /> Retake / View Quiz
              </Link>
              <Link to="/student/dashboard" className="btn-secondary">
                Return to Dashboard
              </Link>
            </div>
          )}

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Detailed Answer Review</h3>
            {data.review.map((item, idx) => {
              const unanswered = item.selectedOptionIndex === -1;
              return (
                <div key={item.questionId} className="card p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Question {idx + 1} · {item.marksObtained}/{item.marks} marks
                    </span>
                    {unanswered ? (
                      <Badge variant="waiting">
                        <MinusCircle className="h-3.5 w-3.5" /> Unanswered
                      </Badge>
                    ) : item.isCorrect ? (
                      <Badge variant="active">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                      </Badge>
                    ) : (
                      <Badge variant="inactive">
                        <XCircle className="h-3.5 w-3.5" /> Incorrect
                      </Badge>
                    )}
                  </div>

                  <p className="mt-3 text-base font-bold text-slate-900">{item.questionText}</p>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {item.options.map((opt, optIdx) => {
                      const isCorrectOpt = optIdx === item.correctOptionIndex;
                      const isSelectedOpt = optIdx === item.selectedOptionIndex;
                      let cls = 'border-slate-200 bg-slate-50/70 text-slate-700';
                      if (isCorrectOpt) {
                        cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold';
                      } else if (isSelectedOpt && !item.isCorrect) {
                        cls = 'border-rose-400 bg-rose-50 text-rose-900 font-semibold';
                      }
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${cls}`}
                        >
                          <span>
                            <strong className="mr-2">{optionLabels[optIdx]}.</strong>
                            {opt}
                          </span>
                          {isCorrectOpt && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                          {isSelectedOpt && !isCorrectOpt && <XCircle className="h-4 w-4 shrink-0 text-rose-600" />}
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-indigo-50/70 p-3.5 text-sm text-indigo-900 border border-indigo-100">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <div>
                        <span className="font-bold">Explanation: </span>
                        {item.explanation}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default QuizResultPage;
