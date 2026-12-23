import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Copy,
  Check,
  Users,
  Play,
  SkipForward,
  Square,
  Trophy,
  Clock,
  ArrowLeft,
  Radio,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getSocket } from '../../services/socket';
import { useToast } from '../../context/ToastContext';

const optionColors = [
  'bg-indigo-600',
  'bg-purple-600',
  'bg-cyan-600',
  'bg-amber-500',
];
const optionLabels = ['A', 'B', 'C', 'D'];

const HostLiveGamePage = () => {
  const { pin } = useParams();
  const toast = useToast();

  const [status, setStatus] = useState('loading');
  const [quizTitle, setQuizTitle] = useState('');
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [participants, setParticipants] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [revealData, setRevealData] = useState(null);
  const [copiedType, setCopiedType] = useState('');

  const inviteUrl = `${window.location.origin}/join/${pin}`;

  useEffect(() => {
    const socket = getSocket();
    const token =
      localStorage.getItem('quizify_token') || sessionStorage.getItem('quizify_token') || '';

    const handleConnect = () => {
      socket.emit('host:join', { pin, token });
    };

    if (socket.connected) {
      handleConnect();
    }
    socket.on('connect', handleConnect);

    socket.on('host:state', (state) => {
      setStatus(state.status);
      setQuizTitle(state.quizTitle);
      setTotalQuestions(state.totalQuestions);
      setParticipants(state.participants || []);
      setLeaderboard(state.leaderboard || []);
      setAnsweredCount(state.answeredCount || 0);
    });

    socket.on('lobby:updated', ({ participants: list }) => {
      setParticipants(list || []);
    });

    socket.on('game:question', (q) => {
      setStatus('question');
      setCurrentQuestion(q);
      setRevealData(null);
      setAnsweredCount(0);
      setRemaining(q.remaining !== undefined ? q.remaining : q.duration);
    });

    socket.on('game:tick', ({ remaining: secs }) => {
      setRemaining(secs);
    });

    socket.on('host:answerProgress', ({ answeredCount: count }) => {
      setAnsweredCount(count);
    });

    socket.on('game:leaderboard', ({ leaderboard: lb }) => {
      setLeaderboard(lb || []);
    });

    socket.on('game:reveal', (payload) => {
      setStatus('reveal');
      setRevealData(payload);
      setLeaderboard(payload.leaderboard || []);
      setRemaining(0);
    });

    socket.on('game:ended', (payload) => {
      setStatus('completed');
      setLeaderboard(payload.leaderboard || []);
      if (payload.quizTitle) setQuizTitle(payload.quizTitle);
      setCurrentQuestion(null);
      setRevealData(null);
    });

    socket.on('game:error', ({ message }) => {
      toast.error(message);
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('host:state');
      socket.off('lobby:updated');
      socket.off('game:question');
      socket.off('game:tick');
      socket.off('host:answerProgress');
      socket.off('game:leaderboard');
      socket.off('game:reveal');
      socket.off('game:ended');
      socket.off('game:error');
    };
  }, [pin, toast]);

  const copyText = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    toast.success(type === 'pin' ? 'PIN copied!' : 'Invitation link copied!');
    setTimeout(() => setCopiedType(''), 2000);
  };

  const emitAction = (event) => {
    const socket = getSocket();
    socket.emit(event, { pin });
  };

  return (
    <DashboardLayout
      title={`Live Control — PIN ${pin}`}
      subtitle={quizTitle || 'Real-time competition control room'}
      actions={
        <div className="flex items-center gap-2">
          <Badge variant={status === 'loading' ? 'indigo' : status} className="uppercase">
            {status}
          </Badge>
        </div>
      }
    >
      <Link
        to="/host/live"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Live Console
      </Link>

      {status === 'loading' ? (
        <LoadingSpinner label="Connecting to live game room..." />
      ) : status === 'waiting' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Lobby PIN Banner */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 p-8 text-center text-white shadow-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
                <Radio className="h-4 w-4 animate-pulse-soft text-emerald-300" />
                Waiting for players to join
              </div>

              <p className="mt-6 text-sm font-semibold text-indigo-100">Join with 6-Digit PIN</p>
              <div className="mt-2 flex items-center justify-center gap-3">
                <span className="text-5xl font-black tracking-[0.22em] sm:text-6xl">
                  {pin}
                </span>
                <button
                  onClick={() => copyText(pin, 'pin')}
                  className="rounded-xl bg-white/15 p-3 hover:bg-white/25 transition"
                  title="Copy PIN"
                >
                  {copiedType === 'pin' ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-black/20 px-4 py-3 text-xs">
                <span className="truncate font-mono text-indigo-100">{inviteUrl}</span>
                <button
                  onClick={() => copyText(inviteUrl, 'link')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 font-bold text-indigo-700 hover:bg-indigo-50"
                >
                  {copiedType === 'link' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Link
                </button>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => emitAction('host:start')}
                  disabled={participants.length === 0}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-3.5 text-base font-extrabold text-indigo-700 shadow-xl transition hover:-translate-y-0.5 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="h-5 w-5 fill-indigo-700" />
                  Start Live Quiz ({totalQuestions} Qs)
                </button>
              </div>
              {participants.length === 0 && (
                <p className="mt-3 text-xs text-indigo-200">
                  Wait for at least one student/guest to join before starting.
                </p>
              )}
            </div>
          </div>

          {/* Participants Lobby */}
          <div className="lg:col-span-5">
            <div className="card p-6 h-full">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900">Joined Participants</h3>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
                  {participants.length}
                </span>
              </div>

              {participants.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-400">
                  Players will appear here in real time as they enter PIN {pin}...
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-2">
                  {participants.map((p) => (
                    <span
                      key={p.participantKey}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold ${
                        p.connected
                          ? 'bg-indigo-50 text-indigo-800 border border-indigo-100'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          p.connected ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                      {p.displayName}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : status === 'completed' ? (
        <div className="card p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <Trophy className="h-9 w-9" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-900">Final Leaderboard</h2>
          <p className="mt-1 text-sm text-slate-500">{quizTitle}</p>

          <div className="mx-auto mt-8 max-w-2xl space-y-3">
            {leaderboard.length === 0 ? (
              <p className="text-sm text-slate-500">No scores recorded.</p>
            ) : (
              leaderboard.map((entry) => (
                <div
                  key={entry.participantKey}
                  className={`flex items-center justify-between rounded-2xl px-5 py-4 ${
                    entry.rank === 1
                      ? 'bg-gradient-to-r from-amber-400/25 to-yellow-100 border border-amber-300'
                      : 'bg-slate-50 border border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black ${
                        entry.rank === 1
                          ? 'bg-amber-400 text-amber-950'
                          : entry.rank === 2
                          ? 'bg-slate-300 text-slate-900'
                          : entry.rank === 3
                          ? 'bg-orange-300 text-orange-950'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <div className="text-left">
                      <p className="text-base font-bold text-slate-900">{entry.displayName}</p>
                      <p className="text-xs text-slate-500">{entry.correctCount} correct answers</p>
                    </div>
                  </div>
                  <span className="text-lg font-black text-indigo-700">{entry.score} pts</span>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Active Question or Reveal Phase */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-5">
            <div className="card p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">
                  Question {(currentQuestion?.questionIndex ?? 0) + 1} of {totalQuestions}
                </span>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                    <Users className="h-3.5 w-3.5" /> {answeredCount}/{participants.length} answered
                  </span>
                  {status === 'question' && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-black ${
                        remaining <= 5 ? 'bg-rose-100 text-rose-700' : 'bg-indigo-600 text-white'
                      }`}
                    >
                      <Clock className="h-4 w-4" /> {remaining}s
                    </span>
                  )}
                </div>
              </div>

              <h2 className="mt-5 text-xl font-extrabold text-slate-900 sm:text-2xl">
                {currentQuestion?.questionText}
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {currentQuestion?.options?.map((opt, idx) => {
                  const isReveal = status === 'reveal' && revealData;
                  const isCorrect = isReveal && revealData.correctOptionIndex === idx;
                  const count = isReveal ? revealData.optionCounts?.[idx] || 0 : 0;
                  return (
                    <div
                      key={idx}
                      className={`relative overflow-hidden rounded-2xl border-2 p-4 transition ${
                        isReveal
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-slate-200 bg-slate-50 opacity-60'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white ${optionColors[idx]}`}
                          >
                            {optionLabels[idx]}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{opt}</span>
                        </div>
                        {isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                      </div>
                      {isReveal && (
                        <p className="mt-2 text-xs font-bold text-slate-600">
                          {count} response{count === 1 ? '' : 's'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {status === 'reveal' && revealData?.explanation && (
                <div className="mt-5 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-900 border border-indigo-100">
                  <strong>Explanation: </strong>
                  {revealData.explanation}
                </div>
              )}

              {/* Host Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <button onClick={() => emitAction('host:end')} className="btn-danger py-2 text-xs">
                  <Square className="h-3.5 w-3.5 fill-white" /> End Quiz
                </button>
                <div className="flex gap-2.5">
                  {status === 'question' ? (
                    <button onClick={() => emitAction('host:reveal')} className="btn-secondary">
                      <Eye className="h-4 w-4" /> Reveal Answer
                    </button>
                  ) : (
                    <button onClick={() => emitAction('host:next')} className="btn-primary">
                      <SkipForward className="h-4 w-4" />
                      {revealData?.isLastQuestion ? 'Show Final Leaderboard' : 'Next Question'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Live Leaderboard */}
          <div className="lg:col-span-4">
            <div className="card p-5 sticky top-20">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3.5">
                <Trophy className="h-5 w-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900">Live Scores</h3>
              </div>
              <div className="mt-4 space-y-2.5 max-h-[420px] overflow-y-auto">
                {leaderboard.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-400">Waiting for scores...</p>
                ) : (
                  leaderboard.map((entry) => (
                    <div
                      key={entry.participantKey}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-xs font-black text-indigo-700">
                          {entry.rank}
                        </span>
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {entry.displayName}
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-indigo-700">{entry.score}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default HostLiveGamePage;
