import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabaseConfigStatus } from '../lib/supabase';
import { SupabaseStatusBanner } from '../components/SupabaseStatusBanner';

export function ForgotPasswordPage() {
  const { isConfigured, resetPassword } = useAuth();
  const { language, t } = useLanguage();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError(t.auth.validationEmail);
      return;
    }

    setSubmitting(true);
    const result = await resetPassword(email, language);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setSent(true);
  };

  return (
    <section className="min-h-[calc(100vh-140px)] bg-slate-50 px-4 py-14 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-md space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.auth.forgotTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{t.auth.forgotSubtitle}</p>

          {(!isConfigured || supabaseConfigStatus.normalizedPathWarning) && (
            <div className="mt-5">
              <SupabaseStatusBanner />
            </div>
          )}

          {sent ? (
            <div className="mt-6 space-y-4">
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-[#006A4E]">
                {t.auth.resetSuccess}
              </p>
              <Link
                to="/login"
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#006A4E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00503B]"
              >
                {t.auth.backToLogin}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-slate-800">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  disabled={!isConfigured || submitting}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15 disabled:cursor-not-allowed disabled:bg-slate-100"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#DC2626]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!isConfigured || submitting}
                className="min-h-[44px] w-full rounded-lg bg-[#006A4E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00503B] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
              >
                {submitting ? t.auth.submitting : t.auth.resetButton}
              </button>
            </form>
          )}

          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm">
            <Link to="/login" className="font-semibold text-[#006A4E] hover:underline">
              {t.auth.backToLogin}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
