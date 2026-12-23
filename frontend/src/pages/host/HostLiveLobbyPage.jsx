import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Radio, Play, Users, Clock, ArrowRight, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const HostLiveLobbyPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [quizzes, setQuizzes] = useState([]);
  const [games, setGames] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState(searchParams.get('quizId') || '');
  const [attemptLimit, setAttemptLimit] = useState(1);
  const [questionDuration, setQuestionDuration] = useState(20);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [qRes, gRes] = await Promise.all([
          api.get('/quizzes/my-quizzes'),
          api.get('/live/my-games'),
        ]);
        const list = qRes.data.quizzes || [];
        setQuizzes(list);
        if (!selectedQuizId && list.length > 0) {
          setSelectedQuizId(list[0]._id);
        }
        setGames(gRes.data.games || []);
      } catch (err) {
        toast.error(err.friendlyMessage || 'Could not load live quiz console.');
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLaunchGame = async (e) => {
    e.preventDefault();
    if (!selectedQuizId) return toast.error('Please select a quiz first.');
    setCreating(true);
    try {
      const { data } = await api.post('/live', {
        quizId: selectedQuizId,
        attemptLimit: Number(attemptLimit),
        questionDuration: Number(questionDuration),
      });
      toast.success(`Live room created! PIN: ${data.game.pin}`);
      navigate(`/host/live/${data.game.pin}`);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not start live game.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardLayout
      title="Live Quiz Competitions"
      subtitle="Generate a 6-digit PIN, invite students, and run real-time Socket.IO quiz battles."
    >
      {loading ? (
        <LoadingSpinner />
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={Radio}
          title="Create a quiz before hosting live"
          description="You need at least one published quiz to launch a live competition."
          action={
            <Link to="/host/quizzes/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" /> Create Quiz
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Launch Form */}
          <div className="lg:col-span-5">
            <form onSubmit={handleLaunchGame} className="card p-6 space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg">
                  <Radio className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Start New Live Session</h3>
                  <p className="text-xs text-slate-500">Generates a unique 6-digit game PIN</p>
                </div>
              </div>

              <div>
                <label className="label-text">Select Quiz *</label>
                <select
                  value={selectedQuizId}
                  onChange={(e) => setSelectedQuizId(e.target.value)}
                  className="input-field"
                >
                  {quizzes.map((q) => (
                    <option key={q._id} value={q._id}>
                      {q.title} ({q.questionCount} Qs · {q.difficulty})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-text">Default Seconds Per Question</label>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={questionDuration}
                  onChange={(e) => setQuestionDuration(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">Participation Limit</label>
                <select
                  value={attemptLimit}
                  onChange={(e) => setAttemptLimit(Number(e.target.value))}
                  className="input-field"
                >
                  <option value={0}>Unlimited Re-entries</option>
                  <option value={1}>One Attempt Per Participant</option>
                  <option value={2}>Two Attempts Per Participant</option>
                </select>
              </div>

              <button type="submit" disabled={creating} className="btn-primary w-full py-3">
                <Play className="h-4 w-4 fill-white" />
                {creating ? 'Generating Game PIN...' : 'Generate PIN & Open Lobby'}
              </button>
            </form>
          </div>

          {/* Recent Live Sessions */}
          <div className="lg:col-span-7">
            <div className="card overflow-hidden">
              <div className="border-b border-slate-100 px-6 py-4">
                <h3 className="text-base font-bold text-slate-900">Your Live Game Sessions</h3>
                <p className="text-xs text-slate-500">Re-open active rooms or inspect past sessions</p>
              </div>

              {games.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No live games hosted yet. Launch your first room on the left!
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {games.map((g) => (
                    <div
                      key={g._id}
                      className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50/70"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-sm font-black tracking-widest text-indigo-700">
                            {g.pin}
                          </span>
                          <Badge variant={g.status}>{g.status}</Badge>
                        </div>
                        <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
                          {g.quizTitle}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" /> {g.participantCount} participants
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {g.questionDuration}s/q
                          </span>
                          <span>{new Date(g.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Link
                        to={`/host/live/${g.pin}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-600 hover:text-white transition"
                      >
                        {g.status === 'completed' ? 'View Leaderboard' : 'Manage Room'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default HostLiveLobbyPage;
