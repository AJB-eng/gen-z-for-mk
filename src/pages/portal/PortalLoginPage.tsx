import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { PageMeta } from '../../components/PageMeta';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const PortalLoginPage: React.FC = () => {
  const { session, adminProfile, isConfigured, signIn, sendPasswordReset } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  if (isConfigured && session && adminProfile?.is_active) {
    return <Navigate to="/portal/dashboard" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your authorised executive email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      showToast('success', 'Authenticated', 'Welcome to the GEN Z FOR MK Executive Portal.');
      navigate('/portal/dashboard', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your registered administrator email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setResetSent(true);
      showToast('success', 'Reset Instructions Sent', 'Check your inbox for the recovery link.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not initiate password reset.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Executive Portal Sign In"
        description="Restricted authentication gateway for authorised GEN Z FOR MK administrators."
      />

      <div className="min-h-screen bg-[#111111] text-white flex flex-col justify-between p-4 sm:p-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-zinc-300 hover:text-[#FFD000] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Official Public Website</span>
          </Link>
        </div>

        <div className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Security Briefing & Integration Status */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-3.5">
              <BrandLogo size="md" />
              <div>
                <p className="font-display font-black text-2xl text-white">GEN Z FOR MK</p>
                <p className="text-xs italic text-[#FFD000]">
                  Executive Administration &amp; Governance Portal
                </p>
              </div>
            </div>

            <h1 className="font-display font-black text-3xl sm:text-4xl text-white leading-tight">
              Authorised Executive Access Only
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              This portal manages official news dispatches, leadership structures, events, reports,
              public documents, and confidential membership records. Access is strictly verified via
              Supabase Authentication and PostgreSQL Row Level Security (RLS).
            </p>

            {!isConfigured ? (
              <div className="bg-amber-950/60 border border-[#FFD000]/60 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#FFD000]">
                  <Database className="w-5 h-5 shrink-0" />
                  <h2 className="font-display font-bold text-sm uppercase tracking-wide">
                    Backend Integration Required Before Live Sign-In
                  </h2>
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed">
                  No simulated or client-side mock login is permitted. To activate live Executive
                  Portal authentication and database operations:
                </p>
                <ol className="text-xs text-zinc-300 space-y-1.5 list-decimal list-inside">
                  <li>
                    Create a Supabase project and run{' '}
                    <code className="bg-black/60 px-1.5 py-0.5 rounded text-[#FFD000]">
                      supabase/migrations/001_initial_schema.sql
                    </code>
                    .
                  </li>
                  <li>
                    Set <code className="bg-black/60 px-1.5 py-0.5 rounded text-[#FFD000]">VITE_SUPABASE_URL</code>{' '}
                    and{' '}
                    <code className="bg-black/60 px-1.5 py-0.5 rounded text-[#FFD000]">
                      VITE_SUPABASE_ANON_KEY
                    </code>{' '}
                    in <code className="bg-black/60 px-1.5 py-0.5 rounded">.env</code> (never expose
                    service-role keys in frontend code).
                  </li>
                  <li>
                    Create an executive user in Supabase Auth and insert their UID into{' '}
                    <code className="bg-black/60 px-1.5 py-0.5 rounded text-[#FFD000]">
                      public.admin_profiles
                    </code>{' '}
                    with role <code className="text-white font-semibold">super_admin</code>.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#FFD000] shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-300 leading-relaxed">
                  All administrative sessions and content modifications are logged in{' '}
                  <code>admin_audit_logs</code> for organisational accountability.
                </p>
              </div>
            )}
          </div>

          {/* Right Sign-In / Password Reset Card */}
          <div className="lg:col-span-6 bg-white text-[#111111] rounded-2xl p-6 sm:p-9 shadow-2xl border-t-4 border-[#FFD000]">
            {mode === 'login' ? (
              <>
                <div className="flex items-center justify-between gap-2 mb-6">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                      Secure Gateway
                    </span>
                    <h2 className="font-display font-black text-2xl text-[#111111]">
                      Administrator Sign In
                    </h2>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-5 bg-red-50 border border-red-300 text-red-900 rounded-xl p-3.5 text-xs leading-relaxed flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="portal-email"
                      className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                    >
                      Executive Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="portal-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="executive@genzformk.org"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="portal-password"
                        className="block text-xs font-bold uppercase text-zinc-700"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setError(null);
                          setResetSent(false);
                        }}
                        className="text-xs font-bold text-amber-800 hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="portal-password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#FFD000] hover:bg-[#E6BB00] disabled:opacity-60 text-[#111111] font-extrabold text-sm py-3.5 px-6 rounded-full shadow-md transition-colors mt-2"
                  >
                    {submitting ? 'Authenticating...' : 'Sign In to Executive Portal'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="mb-6">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                    Account Recovery
                  </span>
                  <h2 className="font-display font-black text-2xl text-[#111111]">
                    Reset Executive Password
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                    Enter your registered executive email to receive a secure password reset link.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-5 bg-red-50 border border-red-300 text-red-900 rounded-xl p-3.5 text-xs leading-relaxed flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {resetSent ? (
                  <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-5 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                    <p className="text-sm text-zinc-800 font-medium">
                      If an active executive account matches <strong>{email}</strong>, a recovery
                      link has been dispatched.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="bg-[#111111] text-[#FFD000] font-bold text-xs px-5 py-2.5 rounded-full"
                    >
                      Back to Sign In
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleReset} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="reset-email"
                        className="block text-xs font-bold uppercase text-zinc-700 mb-1.5"
                      >
                        Executive Email Address
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="executive@genzformk.org"
                        className="w-full px-4 py-3 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#FFD000] hover:bg-[#E6BB00] disabled:opacity-60 text-[#111111] font-extrabold text-sm py-3.5 px-6 rounded-full"
                    >
                      {submitting ? 'Sending Recovery Link...' : 'Send Password Reset Link'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError(null);
                      }}
                      className="w-full text-center text-xs font-bold text-zinc-600 hover:text-[#111111] py-2"
                    >
                      ← Back to Administrator Sign In
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-zinc-500">
          © {new Date().getFullYear()} GEN Z FOR MK • Protected Administrative System
        </p>
      </div>
    </>
  );
};
