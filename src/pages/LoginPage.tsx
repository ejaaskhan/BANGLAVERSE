import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabaseConfigStatus } from '../lib/supabase';
import { SupabaseStatusBanner } from '../components/SupabaseStatusBanner';

export function LoginPage() {
  const { isConfigured, signIn } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError(t.auth.validationEmail);
      return;
    }
    if (password.length < 8) {
      setError(t.auth.validationPassword);
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password, language);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  return (
    <section className="min-h-[calc(100vh-140px)] bg-slate-50 px-4 py-14 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-md space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.auth.loginTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{t.auth.loginSubtitle}</p>

          {(!isConfigured || supabaseConfigStatus.normalizedPathWarning) && (
            <div className="mt-5">
              <SupabaseStatusBanner />
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-800">
                {t.auth.emailLabel}
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                disabled={!isConfigured || submitting}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15 disabled:cursor-not-allowed disabled:bg-slate-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-slate-800"
                >
                  {t.auth.passwordLabel}
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#006A4E] hover:underline"
                >
                  {t.auth.forgotLink}
                </Link>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  disabled={!isConfigured || submitting}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15 disabled:cursor-not-allowed disabled:bg-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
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
              {submitting ? t.auth.submitting : t.auth.loginButton}
            </button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            {t.auth.noAccountPrompt}{' '}
            <Link to="/register" className="font-semibold text-[#006A4E] hover:underline">
              {t.auth.createAccountLink}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
