import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Zap,
  BarChart3,
  ShieldCheck,
  Radio,
  Clock,
  Trophy,
  BookOpen,
  Users,
  CheckCircle2,
  PlayCircle,
  Target,
} from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import QuizCard from '../../components/quiz/QuizCard';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const features = [
  {
    icon: Zap,
    title: 'Instant Auto Evaluation',
    description:
      'Every MCQ submission is scored automatically on the server with accuracy, marks, and detailed answer explanations.',
    color: 'from-indigo-500 to-indigo-600',
  },
  {
    icon: Radio,
    title: 'Real-Time Live Competitions',
    description:
      'Host Kahoot-style live quiz battles powered by Socket.IO with unique 6-digit PINs, timers, and live leaderboards.',
    color: 'from-purple-500 to-violet-600',
  },
  {
    icon: BarChart3,
    title: 'Performance Analytics',
    description:
      'Visualize score trends, subject strengths, and improvement history with interactive Recharts dashboards.',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Security',
    description:
      'Dedicated Student, Host, and Administrator portals protected by JWT auth, bcrypt hashing, and answer masking.',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    icon: Clock,
    title: 'Smart Timed Assessments',
    description:
      'Countdown timers with automatic submission, question navigation palettes, and configurable attempt limits.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: Trophy,
    title: 'Leaderboards & Rankings',
    description:
      'Motivate learners with competitive quiz leaderboards, speed bonuses, streaks, and final podium results.',
    color: 'from-pink-500 to-rose-600',
  },
];

const steps = [
  {
    step: '01',
    title: 'Create Your Account',
    description: 'Sign up as a Student to learn and compete, or as a Host to craft custom MCQ quizzes.',
    icon: Users,
  },
  {
    step: '02',
    title: 'Discover or Build Quizzes',
    description: 'Browse curated quizzes by subject and difficulty, or launch a live room with a 6-digit PIN.',
    icon: BookOpen,
  },
  {
    step: '03',
    title: 'Attempt, Compete & Track',
    description: 'Submit answers in real time, review instant explanations, and watch your scores climb.',
    icon: Target,
  },
];

const LandingPage = () => {
  const { isAuthenticated, getDashboardPath } = useAuth();
  const [stats, setStats] = useState(null);
  const [featuredQuizzes, setFeaturedQuizzes] = useState([]);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [statsRes, quizRes] = await Promise.all([
          api.get('/quizzes/public-stats'),
          api.get('/quizzes?limit=3'),
        ]);
        setStats(statsRes.data);
        setFeaturedQuizzes(quizRes.data.quizzes || []);
      } catch {
        // leave graceful empty fallback if server not reachable yet
      }
    };
    loadHomeData();
  }, []);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="hero-gradient relative overflow-hidden border-b border-indigo-100/60">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-400/15 blur-3xl" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="lg:col-span-7 animate-slide-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-purple-600" />
              Interactive Learning &amp; Live Quiz Competitions
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Learn Smarter.{' '}
              <span className="text-gradient">Play Better.</span>{' '}
              Score Higher.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Quizify transforms studying into an engaging experience with curated MCQ quizzes, instant
              automatic evaluation, rich performance insights, and real-time multiplayer quiz rooms.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={isAuthenticated ? getDashboardPath() : '/register'}
                className="btn-primary px-7 py-3.5 text-base"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Start Learning'}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/explore" className="btn-secondary px-7 py-3.5 text-base">
                Explore Quizzes
              </Link>
              <Link
                to="/join"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-purple-700 transition hover:bg-purple-100/70"
              >
                <PlayCircle className="h-5 w-5" />
                Join with PIN
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Free for students
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Real-time Socket.IO rooms
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Detailed explanations
              </span>
            </div>
          </div>

          {/* Interactive Hero Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative animate-float">
              <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-fuchsia-500/15 blur-xl" />
              <div className="relative rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      <Radio className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Live Quiz Room</p>
                      <p className="text-sm font-bold text-slate-900">PIN: 482 910</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    24 Active
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-semibold text-slate-400">Question 3 of 5 · 14s left</p>
                  <p className="mt-1.5 text-sm font-bold leading-snug text-slate-900">
                    Which React hook handles side effects like API fetching in function components?
                  </p>
                  <div className="mt-4 space-y-2.5">
                    {['useState', 'useEffect', 'useMemo', 'useRef'].map((opt, idx) => (
                      <div
                        key={opt}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                          idx === 1
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700'
                        }`}
                      >
                        <span>
                          <span className="mr-2 font-bold text-slate-400">{'ABCD'[idx]}.</span>
                          {opt}
                        </span>
                        {idx === 1 && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-white">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-300" />
                    <span className="text-xs font-semibold">Live Leaderboard · #1 Ananya</span>
                  </div>
                  <span className="text-sm font-extrabold">1,420 pts</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="relative z-10 -mt-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft md:grid-cols-4 md:p-8">
          {[
            { label: 'Active Quizzes', value: stats ? stats.totalQuizzes : '—', icon: BookOpen, color: 'text-indigo-600' },
            { label: 'Registered Students', value: stats ? stats.totalStudents : '—', icon: Users, color: 'text-purple-600' },
            { label: 'Quiz Attempts', value: stats ? stats.totalAttempts : '—', icon: CheckCircle2, color: 'text-emerald-600' },
            { label: 'Verified Hosts', value: stats ? stats.totalHosts : '—', icon: ShieldCheck, color: 'text-blue-600' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50">
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{stat.value}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Powerful Capabilities
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everything you need to master any subject
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Built for modern classrooms, exam preparation, and live interactive events.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-hover p-6">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.color} text-white shadow-lg`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200/70 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-600">
              How It Works
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Three simple steps to smarter learning
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="relative rounded-3xl border border-indigo-100 bg-gradient-to-b from-indigo-50/60 to-white p-7"
                >
                  <span className="text-4xl font-black text-indigo-100">{s.step}</span>
                  <div className="mt-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Quizzes */}
      {featuredQuizzes.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Featured Library
              </span>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900">
                Popular quizzes to try today
              </h2>
            </div>
            <Link to="/explore" className="btn-secondary">
              View All Quizzes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredQuizzes.map((quiz) => (
              <QuizCard
                key={quiz._id}
                quiz={quiz}
                actionTo={isAuthenticated ? `/student/quizzes/${quiz._id}` : `/login`}
                actionLabel="View Quiz"
              />
            ))}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-700 px-6 py-14 text-center text-white shadow-2xl sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-2xl" />
          <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to elevate your learning?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-indigo-100 sm:text-base">
            Join Quizify today as a student or educator and experience real-time interactive assessments.
          </p>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/join"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <Radio className="h-4 w-4" />
              Join Live Game
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default LandingPage;
