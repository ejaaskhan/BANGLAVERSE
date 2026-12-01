import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { TOP_8_COUNTRIES } from '../../data/probashiData';
import { submitSupportRequest } from '../../lib/ecosystemRepo';
import type { SupportRequestType } from '../../types/ecosystem';
import { ProbashiShell } from '../../components/ProbashiShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';

export function ProbashiHelpPage() {
  const { language, pick } = useLanguage();
  const { user, profile } = useAuth();
  const bn = language === 'bn';

  const [requestType, setRequestType] = useState<SupportRequestType>('general_help');
  const [countryCode, setCountryCode] = useState('uae');
  const [name, setName] = useState(profile?.full_name || '');
  const [contact, setContact] = useState(user?.email || '');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (name.trim().length < 2 || contact.trim().length < 5 || details.trim().length < 10) {
      setError(
        bn
          ? 'অনুগ্রহ করে নাম, যোগাযোগের ইমেইল/ফোন এবং বার্তা সঠিকভাবে লিখুন।'
          : 'Please enter a valid name, contact detail, and message.'
      );
      return;
    }

    setSubmitting(true);
    const res = await submitSupportRequest({
      userId: user?.id ?? null,
      moduleKey: 'probashi-connect',
      requestType,
      countryCode,
      homeDistrict: profile?.district || '',
      requesterName: name,
      contactChannel: contact,
      details,
      urgency: requestType === 'emergency_guidance' ? 'priority' : 'normal',
    });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccessMsg(
      res.persisted
        ? bn
          ? 'আপনার বার্তা গোপনীয় সাপোর্ট কিউতে জমা হয়েছে।'
          : 'Your help request has been saved to the private support queue.'
        : bn
        ? 'প্রিভিউ মোডে বার্তা যাচাই হয়েছে। লাইভ সংরক্ষণের জন্য Supabase কনফিগার করে লগইন করুন।'
        : 'Validated in preview mode. Configure Supabase and sign in to save requests remotely.'
    );
    setDetails('');
  };

  return (
    <ProbashiShell>
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        <div>
          <p className="text-xs font-semibold text-[#006A4E]">
            {bn ? 'সেবা ১০ · হেল্প ও কন্টাক্ট সেন্টার' : 'Service 10 · Help & Contact Center'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {bn ? 'প্রবাসী সহায়তা ও যোগাযোগ কেন্দ্র' : 'Probashi Help & Contact Center'}
          </h1>
        </div>

        <SampleDataNotice
          tone="disclaimer"
          title={bn ? 'জরুরি সতর্কতা' : 'Emergency Notice'}
          body={
            bn
              ? 'যেকোনো তাৎক্ষণিক বিপদ বা চিকিৎসা জরুরি অবস্থায় ওয়েব ফর্মের অপেক্ষা না করে সরাসরি আপনার অবস্থানরত দেশের জরুরি নম্বরে (৯৯৯ / ৯১১ / ১১২) কল করুন।'
              : 'For immediate medical or safety emergencies, call local emergency services (999 / 911 / 112) rather than waiting for a web form response.'
          }
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {bn ? 'সরাসরি সহায়তা বার্তা পাঠান' : 'Send a Help Request'}
            </h2>

            {successMsg ? (
              <div className="mt-5 space-y-4">
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#006A4E]">
                  {successMsg}
                </p>
                <button
                  type="button"
                  onClick={() => setSuccessMsg(null)}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800"
                >
                  {bn ? 'নতুন বার্তা পাঠান' : 'Send another inquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-800">
                      {bn ? 'বিষয়ের ধরন' : 'Request Category'}
                    </label>
                    <select
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value as SupportRequestType)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                    >
                      <option value="general_help">{bn ? 'সাধারণ জিজ্ঞাসা' : 'General Help'}</option>
                      <option value="document_help">{bn ? 'নথিপত্র নির্দেশিকা প্রশ্ন' : 'Document Guidance Inquiry'}</option>
                      <option value="family_assistance">{bn ? 'পরিবার সহায়তা' : 'Family Assistance'}</option>
                      <option value="emergency_guidance">{bn ? 'জরুরি তথ্য নির্দেশিকা' : 'Emergency Guidance'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-800">
                      {bn ? 'দেশ' : 'Country'}
                    </label>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                    >
                      {TOP_8_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {pick(c.name)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-800">
                      {bn ? 'পূর্ণ নাম' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-800">
                      {bn ? 'ইমেইল বা ফোন' : 'Email or Phone'}
                    </label>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-800">
                    {bn ? 'বিস্তারিত বার্তা' : 'Message'}
                  </label>
                  <textarea
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-[#DC2626]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] rounded-lg bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#00503B]"
                >
                  {submitting
                    ? bn
                      ? 'পাঠানো হচ্ছে...'
                      : 'Submitting...'
                    : bn
                    ? 'বার্তা পাঠান'
                    : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>

          <div className="space-y-4 lg:col-span-5">
            <Link
              to="/dashboard/expatriate"
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
            >
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#006A4E]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {bn ? 'ব্যক্তিগত প্রবাসী প্রোফাইল' : 'Private Expatriate Profile'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {bn
                    ? 'আপনার অবস্থানরত দেশ, শহর ও জরুরি পারিবারিক যোগাযোগ নিরাপদে ড্যাশবোর্ডে সংরক্ষণ করুন।'
                    : 'Maintain your host country, city, and emergency contact privately in your dashboard.'}
                </p>
              </div>
            </Link>

            <Link
              to="/dashboard/saved"
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
            >
              <Bookmark className="mt-0.5 h-5 w-5 shrink-0 text-[#061428]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {bn ? 'সংরক্ষিত দেশ, দূতাবাস ও স্থানীয় সেবা' : 'Saved Countries, Embassies & Services'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {bn
                    ? 'আপনার বুকমার্ক করা সব প্রবাসী গাইড ও GRAMVERSE সেবা এক তালিকায় দেখুন।'
                    : 'Access all bookmarked country guides, embassy info, and GRAMVERSE listings in one place.'}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </ProbashiShell>
  );
}
