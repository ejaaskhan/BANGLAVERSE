import React, { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { submitContentReport } from '../lib/ecosystemRepo';
import type { ReportTargetType } from '../types/ecosystem';

interface ReportContentModalProps {
  open: boolean;
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
}

const REPORT_REASONS = [
  { value: 'inaccurate_info', bn: 'ভুল বা অসম্পূর্ণ তথ্য', en: 'Inaccurate or outdated information' },
  { value: 'spam_fraud', bn: 'স্প্যাম বা প্রতারণামূলক পোস্ট', en: 'Spam or fraudulent listing' },
  { value: 'privacy_concern', bn: 'ব্যক্তিগত গোপনীয়তা লঙ্ঘন', en: 'Exposes private personal information' },
  { value: 'inappropriate', bn: 'অনুপযুক্ত বা বিভ্রান্তিকর বিষয়বস্তু', en: 'Inappropriate or misleading content' },
];

export function ReportContentModal({
  open,
  onClose,
  targetType,
  targetId,
  targetTitle,
}: ReportContentModalProps) {
  const { language } = useLanguage();
  const { user, isConfigured } = useAuth();
  const bn = language === 'bn';

  const [reason, setReason] = useState(REPORT_REASONS[0].value);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await submitContentReport({
      userId: user?.id ?? null,
      targetType,
      targetId,
      targetTitle,
      reason,
      details,
    });

    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setDoneMessage(
      res.persisted
        ? bn
          ? 'আপনার রিপোর্ট মডারেটর কিউতে জমা হয়েছে।'
          : 'Your report has been queued for authorized moderator review.'
        : bn
        ? 'প্রিভিউ মোডে রিপোর্ট যাচাই হয়েছে। Supabase সংযুক্ত হলে এটি সরাসরি মডারেটর কিউতে সংরক্ষিত হবে।'
        : 'Report validated in preview mode. Connect Supabase to persist directly to the moderation queue.'
    );
  };

  const handleClose = () => {
    setError(null);
    setDoneMessage(null);
    setDetails('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={bn ? 'বিষয়বস্তু রিপোর্ট করুন' : 'Report content'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Flag className="h-5 w-5 text-[#F42A41]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {bn ? 'তথ্য বা পোস্ট রিপোর্ট করুন' : 'Report listing or post'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={bn ? 'বন্ধ করুন' : 'Close'}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-500">{targetTitle}</p>

        {doneMessage ? (
          <div className="mt-5 space-y-4">
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#006A4E]">
              {doneMessage}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[42px] w-full rounded-lg bg-[#061428] px-4 py-2 text-sm font-semibold text-white hover:bg-[#006A4E]"
            >
              {bn ? 'বন্ধ করুন' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="report-reason" className="block text-sm font-medium text-slate-800">
                {bn ? 'রিপোর্টের কারণ' : 'Reason for report'}
              </label>
              <select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              >
                {REPORT_REASONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {bn ? opt.bn : opt.en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-details" className="block text-sm font-medium text-slate-800">
                {bn ? 'অতিরিক্ত বিবরণ (ঐচ্ছিক)' : 'Additional details (optional)'}
              </label>
              <textarea
                id="report-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  bn
                    ? 'কোন তথ্যটি ভুল বা সংশোধন প্রয়োজন তা সংক্ষেপে লিখুন...'
                    : 'Briefly describe what needs moderator review...'
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            {!isConfigured && (
              <p className="text-xs text-slate-500">
                {bn
                  ? 'প্রিভিউ মোড: Supabase সংযুক্ত থাকলে এটি মডারেটর কিউতে সংরক্ষিত হবে।'
                  : 'Preview mode: reports persist to the moderation queue once Supabase is configured.'}
              </p>
            )}

            {error && (
              <p role="alert" className="text-sm font-medium text-[#DC2626]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[42px] rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {bn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] rounded-lg bg-[#F42A41] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D41F35] disabled:opacity-60"
              >
                {submitting
                  ? bn
                    ? 'জমা হচ্ছে...'
                    : 'Submitting...'
                  : bn
                  ? 'রিপোর্ট জমা দিন'
                  : 'Submit report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
