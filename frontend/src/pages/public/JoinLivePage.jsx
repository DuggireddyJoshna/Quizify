import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Radio, ArrowRight, User, AlertCircle, Sparkles, Users } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const JoinLivePage = () => {
  const { pin: paramPin } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [pin, setPin] = useState(paramPin || '');
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [gamePreview, setGamePreview] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.name && !displayName) {
      setDisplayName(user.name);
    }
  }, [user, displayName]);

  useEffect(() => {
    if (paramPin && /^\d{6}$/.test(paramPin)) {
      lookupPin(paramPin);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramPin]);

  const lookupPin = async (targetPin) => {
    setChecking(true);
    setError('');
    setGamePreview(null);
    try {
      const { data } = await api.get(`/live/pin/${targetPin}`);
      setGamePreview(data.game);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not find a live game with that PIN.');
    } finally {
      setChecking(false);
    }
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    const cleaned = pin.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length !== 6) {
      return setError('Please enter a valid 6-digit Game PIN.');
    }
    lookupPin(cleaned);
  };

  const handleEnterGame = (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      return setError('Please enter a display name to join.');
    }
    const key =
      localStorage.getItem('quizify_guest_key') ||
      `guest:${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem('quizify_guest_key', key);
    sessionStorage.setItem(`quizify_live_name_${gamePreview.pin}`, displayName.trim());

    navigate(`/live/${gamePreview.pin}`, {
      state: { displayName: displayName.trim(), participantKey: key },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-purple-700 to-slate-950 px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-md animate-slide-up">
        <div className="mb-8 text-center">
          <div className="inline-flex justify-center">
            <BrandLogo dark size="lg" />
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-100 backdrop-blur-sm">
            <Radio className="h-3.5 w-3.5 animate-pulse-soft text-emerald-300" />
            Real-Time Quiz Competition
          </div>
        </div>

        <div className="rounded-3xl bg-white p-7 shadow-2xl">
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!gamePreview ? (
            <form onSubmit={handlePinSubmit} className="space-y-5">
              <div className="text-center">
                <h1 className="text-2xl font-extrabold text-slate-900">Join a Live Quiz</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the 6-digit game PIN displayed by your host.
                </p>
              </div>
              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-4 text-center text-3xl font-black tracking-[0.35em] text-indigo-700 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>
              <button type="submit" disabled={checking} className="btn-primary w-full py-3.5 text-base">
                {checking ? 'Finding Session...' : 'Find Game'}
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleEnterGame} className="space-y-5">
              <div className="rounded-2xl bg-indigo-50/70 p-4 border border-indigo-100">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={gamePreview.status}>{gamePreview.status}</Badge>
                  <span className="text-xs font-bold tracking-wider text-indigo-700">
                    PIN: {gamePreview.pin}
                  </span>
                </div>
                <h2 className="mt-2.5 text-lg font-extrabold text-slate-900">
                  {gamePreview.quiz?.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                  <span>{gamePreview.quiz?.questionCount} questions</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {gamePreview.participantCount} joined
                  </span>
                  <span>•</span>
                  <span>Host: {gamePreview.hostName}</span>
                </div>
              </div>

              <div>
                <label className="label-text">
                  Display Name {user ? '(Logged in)' : '(Guest)'}
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your nickname..."
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full py-3.5 text-base">
                <Sparkles className="h-5 w-5" />
                Enter Live Room
              </button>

              <button
                type="button"
                onClick={() => {
                  setGamePreview(null);
                  setError('');
                }}
                className="w-full text-center text-xs font-semibold text-slate-500 hover:text-indigo-600"
              >
                Use a different PIN
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default JoinLivePage;
