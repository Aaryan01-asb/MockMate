import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectTo =
    searchParams.get('redirect') || location.state?.from || '/history';

  async function handleSubmit() {
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password });
      } else {
        await register({ email: email.trim(), password, name: name.trim() });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F9FAFB] flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full bg-[#111827] rounded-2xl border border-white/[0.08] shadow-xl shadow-black/20 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF] hover:text-[#F9FAFB]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to dashboard
            </Link>
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-[#0D1321] border border-white/10 p-1 text-sm">
            <button
              type="button"
              onClick={() => {
                setError('');
                setMode('login');
              }}
              className={`py-2 rounded-lg font-medium transition-colors ${
                mode === 'login'
                  ? 'bg-[#5B5BF6] text-white'
                  : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setError('');
                setMode('register');
              }}
              className={`py-2 rounded-lg font-medium transition-colors ${
                mode === 'register'
                  ? 'bg-[#5B5BF6] text-white'
                  : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
              }`}
            >
              Create Account
            </button>
          </div>

          <div>
            <h1 className="text-xl font-bold text-[#F9FAFB]">
              {mode === 'login' ? 'Welcome back' : 'Create your free account'}
            </h1>
            <p className="text-xs text-[#9CA3AF] mt-1">
              {mode === 'login'
                ? 'Log in to access your saved interview reports and ATS analyses.'
                : 'Sign up to automatically save your future interviews and resume reports.'}
            </p>
          </div>

          <div className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-medium text-[#9CA3AF] mb-1"
                >
                  Name <span className="text-[#6B7280] font-normal">(optional)</span>
                </label>
                <input
                  id="auth-name"
                  type="text"
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-[#6B7280] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[#9CA3AF] mb-1"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-[#6B7280] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#9CA3AF] mb-1"
              >
                Password {mode === 'register' && <span className="text-[#6B7280]">(8+ chars)</span>}
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit();
                }}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#0D1321] border border-white/10 px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder:text-[#6B7280] focus:outline-none focus:border-[#5B5BF6] focus:ring-1 focus:ring-[#5B5BF6]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleSubmit}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#5B5BF6] to-[#4F46E5] hover:from-[#6366F1] hover:to-[#5B5BF6] text-white font-semibold text-sm shadow-lg shadow-[#5B5BF6]/20 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {mode === 'login' ? 'Logging in...' : 'Creating account...'}
                </>
              ) : mode === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  Log In
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Account
                </>
              )}
            </button>
          </div>

          <div className="rounded-xl bg-[#0D1321] border border-white/10 p-3.5 flex items-start gap-2.5 text-xs text-[#9CA3AF] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span>
              Optional. Sign in to save your interview reports and ATS history. We store your resume
              text and interview transcripts. You can delete them anytime.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
