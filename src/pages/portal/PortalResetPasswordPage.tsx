import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, KeyRound } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta';
import { PasswordInput } from '../../components/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const PortalResetPasswordPage: React.FC = () => {
  const { updatePassword, isConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(password);
      setDone(true);
      showToast('success', 'Password Updated', 'Your executive password has been updated.');
      setTimeout(() => navigate('/portal/dashboard'), 1800);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update password.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta title="Update Executive Password" />
      <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-7 shadow-2xl border-t-4 border-[#FFD000]">
          <div className="w-11 h-11 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center mb-4">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="font-display font-black text-2xl text-[#111111]">
            Set New Executive Password
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 mt-1">
            {isConfigured
              ? 'Choose a strong password for your GEN Z FOR MK administrator account.'
              : 'Connect Supabase credentials in .env to process password recovery tokens.'}
          </p>

          {done ? (
            <div className="mt-6 bg-emerald-50 border border-emerald-300 rounded-xl p-5 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
              <p className="text-sm font-bold text-[#111111]">Password updated successfully.</p>
              <Link to="/portal/dashboard" className="text-xs underline font-semibold">
                Continue to Dashboard →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-300 text-red-900 rounded-xl p-3 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-bold uppercase text-zinc-700 mb-1"
                >
                  New Password
                </label>
                <PasswordInput
                  id="reset-new-password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
              </div>
              <div>
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-bold uppercase text-zinc-700 mb-1"
                >
                  Confirm New Password
                </label>
                <PasswordInput
                  id="reset-confirm-password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="py-2.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#FFD000] hover:bg-[#E6BB00] text-[#111111] font-extrabold text-sm py-3 rounded-full"
              >
                {submitting ? 'Updating...' : 'Save New Password'}
              </button>
              <Link
                to="/portal/login"
                className="block text-center text-xs font-bold text-zinc-500 hover:text-[#111111]"
              >
                ← Return to Sign In
              </Link>
            </form>
          )}
        </div>
      </div>
    </>
  );
};
