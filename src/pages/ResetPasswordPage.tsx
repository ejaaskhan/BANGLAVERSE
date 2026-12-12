import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

export function ResetPasswordPage() {
  const { pick } = useLanguage();
  const navigate = useNavigate();
  const [recoveryReady, setRecoveryReady] = useState(() => window.location.hash.includes('type=recovery'));
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) { setChecked(true); return; }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryReady(true);
    });
    void supabase.auth.getSession().finally(() => setChecked(true));
    return () => data.subscription.unsubscribe();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError(pick({ bn: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।', en: 'Password must be at least 8 characters.' }));
      return;
    }
    if (password !== confirmPassword) {
      setError(pick({ bn: 'দুটি পাসওয়ার্ড মিলছে না।', en: 'The passwords do not match.' }));
      return;
    }
    if (!supabase) {
      setError(pick({ bn: 'Supabase কনফিগার করা নেই।', en: 'Supabase is not configured.' }));
      return;
    }
    setSubmitting(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSubmitting(false);
    if (updateError) { setError(updateError.message); return; }
    setSuccess(true);
    await supabase.auth.signOut();
    window.setTimeout(() => navigate('/login'), 1500);
  }

  return (
    <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">{pick({ bn: 'নতুন পাসওয়ার্ড সেট করুন', en: 'Set a new password' })}</h1>
        <p className="mt-2 text-sm text-slate-600">{pick({ bn: 'ইমেইলের রিসেট লিংক থেকে এসে নতুন পাসওয়ার্ড দিন।', en: 'Use the reset link from your email to choose a new password.' })}</p>
        {success ? (
          <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{pick({ bn: 'পাসওয়ার্ড বদলানো হয়েছে। লগইন পেজে নেওয়া হচ্ছে…', en: 'Password updated. Redirecting to login…' })}</p>
        ) : !checked ? (
          <p className="mt-6 text-sm text-slate-600">{pick({ bn: 'লিংক যাচাই করা হচ্ছে…', en: 'Checking your reset link…' })}</p>
        ) : !recoveryReady ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">{pick({ bn: 'এই রিসেট লিংকটি মেয়াদোত্তীর্ণ বা অবৈধ। লগইন পেজ থেকে আবার পাসওয়ার্ড রিসেটের অনুরোধ করুন।', en: 'This reset link is expired or invalid. Please request a new password reset from the login page.' })}</p>
            <Link to="/login" className="inline-block font-semibold text-emerald-700 hover:underline">{pick({ bn: 'লগইনে ফিরুন', en: 'Back to login' })}</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              {pick({ bn: 'নতুন পাসওয়ার্ড', en: 'New password' })}
              <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              {pick({ bn: 'পাসওয়ার্ড আবার লিখুন', en: 'Confirm new password' })}
              <input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
            </label>
            {error ? <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">{error}</p> : null}
            <button type="submit" disabled={submitting} className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60">
              {submitting ? pick({ bn: 'সংরক্ষণ হচ্ছে…', en: 'Saving…' }) : pick({ bn: 'পাসওয়ার্ড বদলান', en: 'Update password' })}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
