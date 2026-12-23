import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, LogIn, Eye, EyeOff, AlertCircle } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const demoAccounts = [
  { role: 'Student', email: 'student@quizify.edu', password: 'password123', badge: 'bg-blue-50 text-blue-700' },
  { role: 'Host', email: 'host@quizify.edu', password: 'password123', badge: 'bg-purple-50 text-purple-700' },
  { role: 'Admin', email: 'admin@quizify.edu', password: 'password123', badge: 'bg-indigo-50 text-indigo-700' },
];

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, googleLogin, getDashboardPath } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectAfterLogin = (user) => {
    const from = location.state?.from?.pathname;
    navigate(from && from !== '/login' ? from : getDashboardPath(user.role), { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      return setError('Please enter both your email and password.');
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password, rememberMe);
      toast.success(`Welcome back, ${user.name}!`);
      redirectAfterLogin(user);
    } catch (err) {
      setError(err.friendlyMessage || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setError('');
    try {
      const { user, isNewUser } = await googleLogin(credential, rememberMe);
      toast.success(
        isNewUser
          ? `Welcome to Quizify, ${user.name}! Your Student account is ready.`
          : `Welcome back, ${user.name}!`
      );
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Google Sign-In failed. Please try again.');
    }
  };

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="hero-gradient flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        <div className="mb-7 text-center">
          <div className="inline-flex justify-center">
            <BrandLogo size="lg" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to continue your learning journey on Quizify.
          </p>
        </div>

        <div className="card p-7 shadow-soft">
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Remember me
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* OR Divider + Student Google Sign-In */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              OR
            </span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="space-y-1.5">
            <GoogleAuthButton
              onSuccessCredential={handleGoogleSuccess}
              onErrorMessage={(msg) => setError(msg)}
              disabled={submitting}
              label="Continue with Google"
            />
            <p className="text-center text-[11px] text-slate-400">
              Google Sign-In is available for Student accounts only.
            </p>
          </div>

          {/* Quick Demo Fill */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="mb-2.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Demo Credentials (after seeding)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className={`rounded-xl px-2 py-2 text-xs font-bold transition hover:opacity-85 ${acc.badge}`}
                >
                  {acc.role}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to Quizify?{' '}
            <Link
              to="/register?role=student"
              className="font-bold text-indigo-600 hover:text-indigo-800"
            >
              Create Student Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
