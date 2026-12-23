import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  Trophy,
  CheckCircle2,
  XCircle,
  Users,
  Radio,
  Sparkles,
  Home,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { getSocket } from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const optionThemes = [
  'bg-indigo-600 hover:bg-indigo-700',
  'bg-purple-600 hover:bg-purple-700',
  'bg-cyan-600 hover:bg-cyan-700',
  'bg-amber-500 hover:bg-amber-600',
];
const optionLabels = ['A', 'B', 'C', 'D'];

const LivePlayPage = () => {
  const { pin } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const displayName =
    location.state?.displayName ||
    sessionStorage.getItem(`quizify_live_name_${pin}`) ||
    user?.name ||
    '';
  const participantKey =
    location.state?.participantKey ||
    localStorage.getItem('quizify_guest_key') ||
    '';

  const [phase, setPhase] = useState('connecting'); // connecting | waiting | question | reveal | ended
  const [quizTitle, setQuizTitle] = useState('');
  const [participantCount, setParticipantCount] = useState(0);
  const [myKey, setMyKey] = useState(participantKey);
  const [myScore, setMyScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [revealData, setRevealData] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    if (!displayName) {
      navigate(`/join/${pin}`, { replace: true });
      return;
    }

    const socket = getSocket();
    const token =
      localStorage.getItem('quizify_token') || sessionStorage.getItem('quizify_token') || '';

    const joinRoom = () => {
      socket.emit('player:join', {
        pin,
        displayName,
        participantKey,
        token,
      });
    };

    if (socket.connected) joinRoom();
    socket.on('connect', joinRoom);

    socket.on('player:joined', (data) => {
      setMyKey(data.participantKey);
      setMyScore(data.score || 0);
      setQuizTitle(data.quizTitle || '');
      setParticipantCount(data.participantCount || 1);
      setLeaderboard(data.leaderboard || []);
      setPhase(data.status === 'waiting' ? 'waiting' : data.status === 'completed' ? 'ended' : 'waiting');
    });

    socket.on('lobby:updated', ({ participantCount: count }) => {
      setParticipantCount(count);
    });

    socket.on('game:question', (q) => {
      setCurrentQuestion(q);
      setRemaining(q.remaining !== undefined ? q.remaining : q.duration);
      setSelectedOption(null);
      setSubmitted(Boolean(q.alreadyAnswered));
      setRevealData(null);
      setPhase('question');
    });

    socket.on('game:tick', ({ remaining: secs }) => {
      setRemaining(secs);
    });

    socket.on('player:answerAck', (ack) => {
      if (ack.accepted) {
        setSubmitted(true);
        setSelectedOption(ack.selectedOptionIndex);
      } else if (ack.message) {
        toast.info(ack.message);
      }
    });

    socket.on('game:leaderboard', ({ leaderboard: lb }) => {
      setLeaderboard(lb || []);
    });

    socket.on('game:reveal', (data) => {
      setRevealData(data);
      setLeaderboard(data.leaderboard || []);
      setPhase('reveal');
    });

    socket.on('game:ended', (data) => {
      setLeaderboard(data.leaderboard || []);
      if (data.quizTitle) setQuizTitle(data.quizTitle);
      setPhase('ended');
    });

    socket.on('game:error', ({ message }) => {
      toast.error(message);
    });

    return () => {
      socket.off('connect', joinRoom);
      socket.off('player:joined');
      socket.off('lobby:updated');
      socket.off('game:question');
      socket.off('game:tick');
      socket.off('player:answerAck');
      socket.off('game:leaderboard');
      socket.off('game:reveal');
      socket.off('game:ended');
      socket.off('game:error');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, displayName]);

  // Sync my live score whenever leaderboard updates
  useEffect(() => {
    const me = leaderboard.find((e) => e.participantKey === myKey);
    if (me) setMyScore(me.score);
  }, [leaderboard, myKey]);

  const myRank = leaderboard.find((e) => e.participantKey === myKey)?.rank || '—';

  const submitAnswer = (optionIdx) => {
    if (submitted || phase !== 'question') return;
    setSelectedOption(optionIdx);
    setSubmitted(true);
    const socket = getSocket();
    socket.emit('player:answer', {
      pin,
      questionIndex: currentQuestion.questionIndex,
      selectedOptionIndex: optionIdx,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-purple-700 to-slate-950 text-white">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <BrandLogo dark size="sm" to="/" />
          <div className="flex items-center gap-3 text-xs sm:text-sm">
            <span className="rounded-xl bg-white/10 px-3 py-1.5 font-bold">
              {displayName}
            </span>
            <span className="rounded-xl bg-amber-400/20 px-3 py-1.5 font-extrabold text-amber-300">
              {myScore} pts
            </span>
            <span className="hidden rounded-xl bg-white/10 px-3 py-1.5 font-bold sm:inline">
              PIN: {pin}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-10">
        {phase === 'connecting' && (
          <div className="py-20 text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-white" />
            <p className="mt-4 text-base font-semibold text-indigo-100">Connecting to game {pin}...</p>
          </div>
        )}

        {phase === 'waiting' && (
          <div className="w-full max-w-lg rounded-3xl bg-white/10 p-10 text-center backdrop-blur-xl ring-1 ring-white/20 animate-slide-up">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
              <Radio className="h-8 w-8 animate-pulse-soft" />
            </div>
            <h1 className="mt-5 text-3xl font-extrabold">You&apos;re in, {displayName}!</h1>
            <p className="mt-2 text-sm text-indigo-100">
              {quizTitle ? `Quiz: ${quizTitle}` : `Game PIN: ${pin}`}
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold">
              <Users className="h-4 w-4" /> {participantCount} player{participantCount === 1 ? '' : 's'} in lobby
            </p>
            <p className="mt-6 text-sm font-medium text-indigo-200 animate-pulse-soft">
              Waiting for the host to start the quiz...
            </p>
          </div>
        )}

        {(phase === 'question' || phase === 'reveal') && currentQuestion && (
          <div className="w-full space-y-6 animate-fade-in">
            {/* Timer & progress */}
            <div className="flex items-center justify-between gap-4">
              <span className="rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold backdrop-blur-sm">
                Question {currentQuestion.questionIndex + 1} of {currentQuestion.totalQuestions}
              </span>
              {phase === 'question' ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-base font-black ${
                    remaining <= 5 ? 'bg-rose-500 text-white animate-pulse' : 'bg-white text-indigo-700'
                  }`}
                >
                  <Clock className="h-4 w-4" /> {remaining}s
                </span>
              ) : (
                <span className="rounded-full bg-purple-500/40 px-4 py-1.5 text-xs font-bold">
                  Answer Revealed · Next question soon...
                </span>
              )}
            </div>

            {/* Question Card */}
            <div className="rounded-3xl bg-white p-6 text-center text-slate-900 shadow-2xl sm:p-8">
              <h2 className="text-xl font-extrabold leading-snug sm:text-2xl">
                {currentQuestion.questionText}
              </h2>
            </div>

            {/* Answer Buttons */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isReveal = phase === 'reveal' && revealData;
                const isCorrect = isReveal && revealData.correctOptionIndex === idx;

                let btnClass = `${optionThemes[idx]} text-white shadow-lg`;
                if (isReveal) {
                  if (isCorrect) {
                    btnClass = 'bg-emerald-500 text-white ring-4 ring-emerald-300 shadow-xl';
                  } else if (isSelected) {
                    btnClass = 'bg-rose-600 text-white ring-4 ring-rose-300 opacity-90';
                  } else {
                    btnClass = 'bg-white/15 text-white/60';
                  }
                } else if (submitted) {
                  btnClass = isSelected
                    ? `${optionThemes[idx]} text-white ring-4 ring-white shadow-xl`
                    : 'bg-white/15 text-white/60 cursor-not-allowed';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={submitted || phase !== 'question'}
                    onClick={() => submitAnswer(idx)}
                    className={`flex items-center justify-between gap-3 rounded-2xl p-5 text-left font-bold transition-all duration-150 ${btnClass} ${
                      !submitted && phase === 'question' ? 'hover:-translate-y-0.5 active:translate-y-0' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/20 text-sm font-black">
                        {optionLabels[idx]}
                      </span>
                      <span className="text-sm sm:text-base">{opt}</span>
                    </div>
                    {isReveal && isCorrect && <CheckCircle2 className="h-6 w-6 shrink-0" />}
                    {isReveal && isSelected && !isCorrect && <XCircle className="h-6 w-6 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {phase === 'question' && submitted && (
              <div className="rounded-2xl bg-white/15 p-4 text-center text-sm font-semibold backdrop-blur-sm">
                Answer locked in! Waiting for timer or remaining players...
              </div>
            )}

            {phase === 'reveal' && revealData && (
              <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-md ring-1 ring-white/20 space-y-3">
                <div className="flex items-center justify-center gap-2 text-lg font-extrabold">
                  {selectedOption === revealData.correctOptionIndex ? (
                    <>
                      <Sparkles className="h-5 w-5 text-emerald-300" />
                      <span className="text-emerald-300">Correct Answer! Great job!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-rose-300" />
                      <span className="text-rose-200">
                        {selectedOption === null ? 'Time expired!' : 'Not quite right!'}
                      </span>
                    </>
                  )}
                </div>
                {revealData.explanation && (
                  <p className="text-center text-sm text-indigo-100">{revealData.explanation}</p>
                )}
                <p className="text-center text-xs font-bold text-amber-300">
                  Your Rank: #{myRank} · Score: {myScore} pts
                </p>
              </div>
            )}
          </div>
        )}

        {phase === 'ended' && (
          <div className="w-full max-w-2xl rounded-3xl bg-white p-8 text-center text-slate-900 shadow-2xl animate-slide-up">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <Trophy className="h-9 w-9" />
            </div>
            <h1 className="mt-4 text-3xl font-extrabold">Quiz Completed!</h1>
            <p className="mt-1 text-sm text-slate-500">{quizTitle}</p>

            <div className="mt-5 inline-flex items-center gap-4 rounded-2xl bg-indigo-50 px-6 py-3 text-indigo-900">
              <div>
                <p className="text-xs font-bold uppercase text-indigo-500">Your Rank</p>
                <p className="text-2xl font-black">#{myRank}</p>
              </div>
              <span className="h-8 w-px bg-indigo-200" />
              <div>
                <p className="text-xs font-bold uppercase text-indigo-500">Final Score</p>
                <p className="text-2xl font-black">{myScore} pts</p>
              </div>
            </div>

            <div className="mt-7 space-y-2.5 text-left">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Final Leaderboard
              </h3>
              {leaderboard.map((entry) => (
                <div
                  key={entry.participantKey}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 ${
                    entry.participantKey === myKey
                      ? 'bg-indigo-50 border-2 border-indigo-400'
                      : 'bg-slate-50 border border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black ${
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
                    <span className="font-bold text-slate-900">
                      {entry.displayName} {entry.participantKey === myKey ? '(You)' : ''}
                    </span>
                  </div>
                  <span className="font-black text-indigo-700">{entry.score} pts</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-center gap-3">
              <Link to="/" className="btn-primary">
                <Home className="h-4 w-4" /> Back to Home
              </Link>
              <Link to="/join" className="btn-secondary">
                Join Another Game
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LivePlayPage;
