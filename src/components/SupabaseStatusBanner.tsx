import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabaseConfigStatus } from '../lib/supabase';

export function SupabaseStatusBanner() {
  const { language, t } = useLanguage();
  const isBn = language === 'bn';

  if (supabaseConfigStatus.isConfigured && supabaseConfigStatus.normalizedPathWarning) {
    return (
      <div
        role="status"
        className="rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-slate-800"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-1 text-xs leading-relaxed">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              {isBn
                ? 'Supabase URL স্বয়ংক্রিয়ভাবে সংশোধন করা হয়েছে'
                : 'Supabase URL automatically normalized to root origin'}
            </h3>
            <p className="text-slate-700">
              {isBn
                ? `আপনার VITE_SUPABASE_URL-এ অতিরিক্ত পাথ (${supabaseConfigStatus.strippedPath}) শনাক্ত হয়েছে। নিবন্ধন সচল রাখতে মূল প্রজেক্ট URL ব্যবহার করা হয়েছে। অনুগ্রহ করে এনভায়রনমেন্ট সেটিংসে https://PROJECT_REF.supabase.co ফরম্যাটে আপডেট করুন।`
                : `An extra path (${supabaseConfigStatus.strippedPath}) was detected in VITE_SUPABASE_URL. The app automatically normalized it to the root origin so signup works; please update VITE_SUPABASE_URL to https://PROJECT_REF.supabase.co.`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (supabaseConfigStatus.isConfigured) {
    return null;
  }

  if (supabaseConfigStatus.configIssue === 'secret_key_blocked') {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50/90 p-5 text-slate-800"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
          <div className="space-y-2 text-sm">
            <h3 className="font-display font-semibold text-rose-950">
              {isBn
                ? 'ফ্রন্টএন্ডে Secret Key ব্লক করা হয়েছে'
                : 'Secret key blocked in frontend configuration'}
            </h3>
            <p className="text-xs leading-relaxed text-rose-900">
              {isBn
                ? 'ব্রাউজার এনভায়রনমেন্টে Supabase Secret বা Service Role Key শনাক্ত হয়েছে। নিরাপত্তার জন্য ফ্রন্টএন্ডে কখনোই Secret Key ব্যবহার করবেন না—শুধুমাত্র Publishable/Anon Key (VITE_SUPABASE_PUBLISHABLE_KEY অথবা VITE_SUPABASE_ANON_KEY) ব্যবহার করুন।'
                : 'A Supabase Secret or Service Role key was detected in browser environment variables. Never expose secret keys in frontend code—use only your Publishable/Anon key (VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY).'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    supabaseConfigStatus.configIssue === 'dashboard_url' ||
    supabaseConfigStatus.configIssue === 'invalid_url'
  ) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-amber-200 bg-amber-50/90 p-5 text-slate-800"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-2 text-sm">
            <h3 className="font-display font-semibold text-slate-900">
              {isBn
                ? 'VITE_SUPABASE_URL ফরম্যাট সঠিক নয়'
                : 'Invalid VITE_SUPABASE_URL format'}
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              {supabaseConfigStatus.configIssue === 'dashboard_url'
                ? isBn
                  ? 'আপনি Supabase ড্যাশবোর্ডের লিংক দিয়েছেন। Project Settings → API থেকে মূল প্রজেক্ট URL (https://PROJECT_REF.supabase.co) কপি করে বসান।'
                  : 'It looks like a Supabase Dashboard URL was entered. Copy the root Project URL (https://PROJECT_REF.supabase.co) from Project Settings → API.'
                : isBn
                ? 'VITE_SUPABASE_URL অবশ্যই https://PROJECT_REF.supabase.co ফরম্যাটে হতে হবে এবং এতে /rest/v1 বা /auth/v1 থাকবে না।'
                : 'VITE_SUPABASE_URL must be your root project URL (https://PROJECT_REF.supabase.co) without extra paths such as /rest/v1 or /auth/v1.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="rounded-xl border border-amber-200 bg-amber-50/90 p-5 text-slate-800"
    >
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div className="space-y-2.5 text-sm">
          <h3 className="font-display font-semibold text-slate-900">
            {t.auth.unconfiguredTitle}
          </h3>
          <p className="leading-relaxed text-slate-700">{t.auth.unconfiguredBody}</p>
          <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
            {t.auth.unconfiguredSteps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
