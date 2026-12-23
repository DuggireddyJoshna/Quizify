import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertCircle,
  CheckCircle2,
  Award,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const optionLabels = ['A', 'B', 'C', 'D'];

const formatTime = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const QuizAttemptPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [quiz, setQuiz] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: optionIdx }
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');

  const startedAtRef = useRef(Date.now());
  const submittedRef = useRef(false);

  const handleSubmit = useCallback(
    async (auto = false) => {
      if (submittedRef.current || !quiz) return;
      submittedRef.current = true;
      setSubmitting(true);
      setShowConfirm(false);

      const timeTaken = Math.round((Date.now() - startedAtRef.current) / 1000);
      const formattedAnswers = quiz.questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: answers[q._id] !== undefined ? answers[q._id] : -1,
      }));

      try {
        const { data } = await api.post('/attempts', {
          quizId: quiz._id,
          answers: formattedAnswers,
          timeTaken,
        });
        if (auto) {
          toast.info("Time's up! Your quiz was automatically submitted.");
        } else {
          toast.success('Quiz submitted and evaluated!');
        }
        navigate(`/student/results/${data.attemptId}`, { replace: true });
      } catch (err) {
        submittedRef.current = false;
        setSubmitting(false);
        toast.error(err.friendlyMessage || 'Submission failed.');
      }
    },
    [quiz, answers, navigate, toast]
  );

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const { data } = await api.get(`/quizzes/${id}`);
        if (!data.canAttempt) {
          setError('You have reached the maximum attempt limit for this quiz.');
          return;
        }
        setQuiz(data.quiz);
        setRemainingSeconds((data.quiz.duration || 10) * 60);
        startedAtRef.current = Date.now();
      } catch (err) {
        setError(err.friendlyMessage || 'Failed to load quiz.');
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [id]);

  // Countdown timer
  useEffect(() => {
    if (!quiz || loading || submittedRef.current) return;
    if (remainingSeconds <= 0) {
      handleSubmit(true);
      return;
    }
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, loading, remainingSeconds, handleSubmit]);

  if (loading) return <LoadingSpinner fullScreen label="Preparing your quiz..." />;

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9fc] p-4">
        <div className="card max-w-md p-8 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">Unable to Start Quiz</h2>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button onClick={() => navigate('/student/quizzes')} className="btn-primary mt-6">
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const isLowTime = remainingSeconds <= 60;
  const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);

  const selectOption = (optIdx) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion._id]: optIdx }));
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb]">
      {/* Sticky Quiz Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size="sm" to="#" />
            <span className="hidden h-5 w-px bg-slate-200 sm:block" />
            <p className="hidden truncate text-sm font-bold text-slate-800 sm:block">
              {quiz.title}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-extrabold tabular-nums transition ${
                isLowTime
                  ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200 animate-pulse-soft'
                  : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTime(remainingSeconds)}
            </div>
            <button
              onClick={() => setShowConfirm(true)}
              disabled={submitting}
              className="btn-primary py-2 text-xs sm:text-sm"
            >
              <Send className="h-4 w-4" />
              Submit
            </button>
          </div>
        </div>
        <div className="h-1 w-full bg-slate-100">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Question Card */}
        <div className="lg:col-span-8">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                <Award className="h-3.5 w-3.5" />
                {currentQuestion.marks} {currentQuestion.marks === 1 ? 'mark' : 'marks'}
              </span>
            </div>

            <h2 className="mt-5 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
              {currentQuestion.questionText}
            </h2>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((opt, optIdx) => {
                const selected = answers[currentQuestion._id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => selectOption(optIdx)}
                    className={`group flex w-full items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition-all duration-150 ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold transition ${
                        selected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-700'
                      }`}
                    >
                      {optionLabels[optIdx]}
                    </span>
                    <span className={`flex-1 text-sm font-medium sm:text-base ${selected ? 'text-indigo-950 font-semibold' : 'text-slate-700'}`}>
                      {opt}
                    </span>
                    {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-indigo-600" />}
                  </button>
                );
              })}
            </div>

            {/* Navigation Footer */}
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="btn-secondary"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>

              {answers[currentQuestion._id] !== undefined && (
                <button
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => {
                      const next = { ...prev };
                      delete next[currentQuestion._id];
                      return next;
                    })
                  }
                  className="text-xs font-semibold text-slate-500 hover:text-rose-600"
                >
                  Clear Selection
                </button>
              )}

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="btn-primary"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowConfirm(true)}
                  className="btn-primary"
                >
                  Finish &amp; Submit <Send className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Palette */}
        <div className="lg:col-span-4">
          <div className="card sticky top-24 p-5">
            <h3 className="text-sm font-bold text-slate-900">Question Navigator</h3>
            <p className="mt-1 text-xs text-slate-500">
              {answeredCount} answered · {unansweredCount} remaining
            </p>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q._id] !== undefined;
                const isCurrent = idx === currentIdx;
                return (
                  <button
                    key={q._id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`flex h-10 w-full items-center justify-center rounded-xl text-sm font-bold transition ${
                      isCurrent
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 ring-offset-1'
                        : isAnswered
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-indigo-600" /> Current Question
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-emerald-200" /> Answered
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-slate-200" /> Unanswered
              </div>
            </div>
          </div>
        </div>
      </main>

      <ConfirmModal
        open={showConfirm}
        danger={false}
        loading={submitting}
        title="Submit Quiz?"
        message={
          unansweredCount > 0
            ? `You have ${unansweredCount} unanswered question${unansweredCount === 1 ? '' : 's'}. Are you sure you want to submit now?`
            : 'All questions answered! Ready to submit and view your instant evaluation?'
        }
        confirmLabel="Submit Quiz"
        onConfirm={() => handleSubmit(false)}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
};

export default QuizAttemptPage;
