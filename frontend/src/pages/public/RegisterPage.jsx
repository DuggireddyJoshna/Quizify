import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Building2,
  GraduationCap,
  Presentation,
  AlertCircle,
  UserPlus,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'host' ? 'host' : 'student';

  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [institution, setInstitution] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register, googleLogin, getDashboardPath } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (credential) => {
    setError('');
    try {
      const { user, isNewUser } = await googleLogin(credential, true);
      toast.success(
        isNewUser
          ? `Welcome to Quizify, ${user.name}! Your Student account has been created.`
          : `Welcome back, ${user.name}!`
      );
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Google authentication failed. Please try again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        institution: institution.trim(),
      });
      toast.success('Account created! Welcome to Quizify.');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="hero-gradient flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg animate-slide-up">
        <div className="mb-7 text-center">
          <div className="inline-flex justify-center">
            <BrandLogo size="lg" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
            Create your Quizify account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Choose your role and start learning or hosting quizzes today.
          </p>
        </div>

        <div className="card p-7 shadow-soft">
          {/* Role selector */}
          <div className="mb-6 grid grid-cols-2 gap-3">
            {[
              { id: 'student', label: 'Student', sub: 'Take quizzes & compete', icon: GraduationCap },
              { id: 'host', label: 'Host / Educator', sub: 'Create & host live quizzes', icon: Presentation },
            ].map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`flex flex-col items-center rounded-2xl border-2 p-4 text-center transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-200'
                  }`}
                >
                  <Icon className={`h-6 w-6 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span className="mt-2 text-sm font-bold">{item.label}</span>
                  <span className="mt-0.5 text-[11px] text-slate-500">{item.sub}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {role === 'student' && (
            <div className="mb-5">
              <GoogleAuthButton
                onSuccessCredential={handleGoogleSuccess}
                onErrorMessage={(msg) => setError(msg)}
                disabled={submitting}
                label="Continue with Google"
              />
              <div className="mt-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  OR REGISTER WITH EMAIL
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name *</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Johnson"
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Institution (Optional)</label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="University / School"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label-text">Email Address *</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Password *</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Confirm Password *</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating Account...' : `Register as ${role === 'host' ? 'Host' : 'Student'}`}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-800">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
