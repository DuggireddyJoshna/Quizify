import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Send, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import api from '../../services/api';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return setError('Please enter a valid registered email address.');
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: cleanEmail });
      setSuccessMessage(
        data.message ||
          'If an active student account is registered with this email, a password reset link has been sent.'
      );
    } catch (err) {
      setError(err.friendlyMessage || 'Could not process password reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="hero-gradient flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-slide-up">
        <div className="mb-7 text-center">
          <div className="inline-flex justify-center">
            <BrandLogo size="lg" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
            Forgot your password?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter your registered student email and we&apos;ll send you a secure reset link.
          </p>
        </div>

        <div className="card p-7 shadow-soft">
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage ? (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Check your inbox</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{successMessage}</p>
                <p className="mt-2 text-xs text-slate-500">
                  The reset link expires in <strong>15 minutes</strong> and can only be used once.
                </p>
              </div>
              <div className="flex flex-col gap-2.5">
                <Link to="/login" className="btn-primary w-full py-2.5">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Login
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSuccessMessage('');
                    setEmail('');
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Send to a different email
                </button>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label-text">Registered Student Email</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@university.edu"
                      className="input-field pl-10"
                      autoComplete="email"
                    />
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600">
                Remember your password?{' '}
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Login
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
