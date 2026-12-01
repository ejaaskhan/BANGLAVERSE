import { Info, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface SampleDataNoticeProps {
  title?: string;
  body?: string;
  source?: 'sample' | 'supabase';
  customMessage?: string;
  tone?: 'sample' | 'disclaimer' | 'privacy';
  className?: string;
}

export function SampleDataNotice({
  title,
  body,
  source,
  customMessage,
  tone = 'sample',
  className = '',
}: SampleDataNoticeProps) {
  const { language } = useLanguage();
  const bn = language === 'bn';

  if (source === 'supabase' && !customMessage && !body) {
    return null;
  }

  const resolvedTitle =
    title ??
    (source === 'supabase'
      ? bn
        ? 'লাইভ ডাটাবেস ও পাঠ্যসূচি ঘোষণা'
        : 'Live Database & Curriculum Notice'
      : bn
      ? 'নমুনা শিক্ষামূলক তথ্য'
      : 'Sample Educational Data');

  const resolvedBody =
    body ??
    customMessage ??
    (bn
      ? 'এই অংশে ১ম–৮ম শ্রেণির নমুনা শিক্ষামূলক তথ্য প্রদর্শিত হচ্ছে। Supabase সংযুক্ত করলে এটি স্বয়ংক্রিয়ভাবে লাইভ ডাটাবেসের সাথে যুক্ত হবে।'
      : 'Clearly labeled Class 1–8 sample study records are shown here. Once Supabase credentials are configured, records sync automatically with your live database.');

  const resolvedTone = customMessage && tone === 'sample' ? 'disclaimer' : tone;

  const styles =
    resolvedTone === 'disclaimer'
      ? 'border-amber-200 bg-amber-50/80 text-slate-800'
      : resolvedTone === 'privacy'
      ? 'border-emerald-200 bg-emerald-50/75 text-slate-800'
      : 'border-slate-200 bg-slate-50 text-slate-700';

  const Icon = resolvedTone === 'disclaimer' ? ShieldAlert : Info;
  const iconColor =
    resolvedTone === 'disclaimer'
      ? 'text-amber-700'
      : resolvedTone === 'privacy'
      ? 'text-[#006A4E]'
      : 'text-slate-600';

  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-xs leading-relaxed sm:text-sm ${styles} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
      <p>
        <strong className="font-semibold text-slate-900">{resolvedTitle}: </strong>
        {resolvedBody}
      </p>
    </div>
  );
}
