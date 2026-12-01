import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Eye, EyeOff, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabaseConfigStatus } from '../lib/supabase';
import { SupabaseStatusBanner } from '../components/SupabaseStatusBanner';
import { CascadingLocationSelector } from '../components/CascadingLocationSelector';
import { EMPTY_PROFILE_LOCATION, type ProfileLocationSelection } from '../types/location';

export function RegisterPage() {
  const { isConfigured, signUp } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const isBn = language === 'bn';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [locationSelection, setLocationSelection] =
    useState<ProfileLocationSelection>(EMPTY_PROFILE_LOCATION);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError(t.auth.validationName);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError(t.auth.validationEmail);
      return;
    }
    if (password.length < 8) {
      setError(t.auth.validationPassword);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.auth.validationConfirm);
      return;
    }

    setSubmitting(true);
    const hasLoc = Boolean(locationSelection.division_id || locationSelection.district_id);
    const result = await signUp(
      email,
      password,
      fullName,
      language,
      hasLoc ? locationSelection : null,
    );
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.sessionActive) {
      navigate('/dashboard', { replace: true });
      return;
    }

    setSuccess(true);
  };

  return (
    <section className="min-h-[calc(100vh-140px)] bg-slate-50 px-4 py-14 sm:px-6 lg:py-20">
      <div className={`mx-auto space-y-6 transition-all ${showLocationPicker ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {t.auth.registerTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{t.auth.registerSubtitle}</p>

          {(!isConfigured || supabaseConfigStatus.normalizedPathWarning) && (
            <div className="mt-5">
              <SupabaseStatusBanner />
            </div>
          )}

          {success ? (
            <div className="mt-6 space-y-4">
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-[#006A4E]">
                {t.auth.registerSuccess}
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
                <label htmlFor="reg-name" className="block text-sm font-medium text-slate-800">
                  {t.auth.fullNameLabel}
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.auth.fullNamePlaceholder}
                  disabled={!isConfigured || submitting}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15 disabled:cursor-not-allowed disabled:bg-slate-100"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-800">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="reg-email"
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
                <label htmlFor="reg-password" className="block text-sm font-medium text-slate-800">
                  {t.auth.passwordLabel}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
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

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-800">
                  {t.auth.confirmPasswordLabel}
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.auth.confirmPasswordPlaceholder}
                  disabled={!isConfigured || submitting}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15 disabled:cursor-not-allowed disabled:bg-slate-100"
                />
              </div>

              {/* Optional Bangladesh Location Picker */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <button
                  type="button"
                  onClick={() => setShowLocationPicker((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <MapPin className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                    <span>
                      {isBn
                        ? 'বাংলাদেশে আপনার অবস্থান যোগ করুন (ঐচ্ছিক — পরে প্রোফাইল থেকেও পরিবর্তন করা যাবে)'
                        : 'Add your Bangladesh location (Optional — editable anytime in Profile)'}
                    </span>
                  </span>
                  {showLocationPicker ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                </button>

                {locationSelection.formatted_address_en && !showLocationPicker && (
                  <p className="mt-1.5 text-xs font-medium text-[#006A4E]">
                    {isBn
                      ? locationSelection.formatted_address_bn
                      : locationSelection.formatted_address_en}
                  </p>
                )}

                {showLocationPicker && (
                  <div className="mt-4 border-t border-slate-200 pt-4">
                    <CascadingLocationSelector
                      value={locationSelection}
                      onChange={(next) => setLocationSelection(next)}
                      disabled={!isConfigured || submitting}
                      compact
                    />
                  </div>
                )}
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
                {submitting ? t.auth.submitting : t.auth.registerButton}
              </button>
            </form>
          )}

          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            {t.auth.haveAccountPrompt}{' '}
            <Link to="/login" className="font-semibold text-[#006A4E] hover:underline">
              {t.auth.signInLink}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
