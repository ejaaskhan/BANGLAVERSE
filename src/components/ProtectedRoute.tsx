import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SupabaseStatusBanner } from './SupabaseStatusBanner';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isConfigured, loading, user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
        <div className="space-y-4">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-40 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3 text-slate-900">
            <Lock className="h-5 w-5 text-[#006A4E]" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold">{t.auth.protectedNoticeTitle}</h1>
          </div>
          <p className="mt-2 text-sm text-slate-600">{t.auth.protectedNoticeBody}</p>

          <div className="mt-6">
            <SupabaseStatusBanner />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/login"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#00503B]"
            >
              {t.auth.backToLogin}
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.modulePage.backHome}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
