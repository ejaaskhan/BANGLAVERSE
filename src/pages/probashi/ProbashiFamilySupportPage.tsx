import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, GraduationCap, HeartPulse, PhoneCall, Sprout } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { TOP_8_COUNTRIES } from '../../data/probashiData';
import { submitSupportRequest } from '../../lib/ecosystemRepo';
import { ProbashiShell } from '../../components/ProbashiShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';

export function ProbashiFamilySupportPage() {
  const { language, pick } = useLanguage();
  const { user, profile, isConfigured } = useAuth();
  const [searchParams] = useSearchParams();
  const bn = language === 'bn';

  const [countryCode, setCountryCode] = useState(searchParams.get('country') || 'uae');
  const [homeDistrict, setHomeDistrict] = useState(profile?.district || '');
  const [requesterName, setRequesterName] = useState(profile?.full_name || '');
  const [contactChannel, setContactChannel] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'priority'>('normal');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);

    if (
      requesterName.trim().length < 2 ||
      homeDistrict.trim().length < 2 ||
      contactChannel.trim().length < 5 ||
      details.trim().length < 10
    ) {
      setError(
        bn
          ? 'অনুগ্রহ করে নাম, বাংলাদেশের জেলা, নিরাপদ যোগাযোগ মাধ্যম এবং সহায়তার বিবরণ সঠিকভাবে পূরণ করুন।'
          : 'Please complete your name, home district in Bangladesh, contact channel, and request details.'
      );
      return;
    }

    setSubmitting(true);
    const res = await submitSupportRequest({
      userId: user?.id ?? null,
      moduleKey: 'probashi-connect',
      requestType: 'family_assistance',
      countryCode,
      homeDistrict,
      requesterName,
      contactChannel,
      details,
      urgency,
    });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setConfirmation(
      res.persisted
        ? bn
          ? 'আপনার গোপনীয় পরিবার সহায়তা অনুরোধটি সুরক্ষিতভাবে সংরক্ষিত হয়েছে। এটি কেবল আপনার অ্যাকাউন্ট ও অনুমোদিত টিম দেখতে পারবেন।'
          : 'Your private family assistance request has been saved securely under Row Level Security.'
        : bn
        ? 'প্রিভিউ মোডে অনুরোধ যাচাই হয়েছে। ব্যক্তিগত অনুরোধ সংরক্ষণের জন্য Supabase কনফিগার করে লগইন করুন।'
        : 'Validated in preview mode. Configure Supabase and sign in to persist private requests securely.'
    );
    setDetails('');
  };

  return (
    <ProbashiShell>
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        <div>
          <p className="text-xs font-semibold text-[#006A4E]">
            {bn ? 'প্রবাসী পরিবার সহায়তা কেন্দ্র' : 'Probashi Family Support Center'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {bn
              ? 'বাংলাদেশে থাকা পরিবারের জন্য সেবা ও গোপনীয় সহায়তা'
              : 'Family Assistance, Local Services, Education & Healthcare'}
          </h1>
        </div>

        <SampleDataNotice
          tone="privacy"
          title={bn ? 'ব্যক্তিগত তথ্যের কঠোর সুরক্ষা' : 'Strict Personal Data Protection'}
          body={
            bn
              ? 'পরিবার সহায়তা ফর্মে প্রদত্ত ব্যক্তিগত যোগাযোগ ও পারিবারিক বিবরণ কখনো পাবলিক ডিরেক্টরিতে দেখানো হয় না। PostgreSQL Row Level Security (RLS) নীতির মাধ্যমে এগুলো কেবল অনুরোধকারী ও অনুমোদিত মডারেটরের জন্য সীমাবদ্ধ।'
              : 'Family assistance requests are strictly private and never appear in public feeds. PostgreSQL Row Level Security restricts access exclusively to your account and authorized support reviewers.'
          }
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Private Family Assistance Request Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {bn ? 'পরিবার সহায়তা অনুরোধ পাঠান' : 'Submit a Family Assistance Request'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {bn
                ? 'দেশে থাকা পরিবারের জন্য স্থানীয় সমন্বয়, প্রবীণ যত্ন নির্দেশিকা বা তথ্যগত সহায়তার অনুরোধ জানান।'
                : 'Request guidance or coordination support for family members residing in Bangladesh.'}
            </p>

            {confirmation ? (
              <div className="mt-6 space-y-4">
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-[#006A4E]">
                  {confirmation}
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  {bn ? 'আরেকটি অনুরোধ পাঠান' : 'Send another request'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-800">
                      {bn ? 'আপনার নাম' : 'Your Name'}
                    </label>
                    <input
                      type="text"
                      value={requesterName}
                      onChange={(e) => setRequesterName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#006A4E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-800">
                      {bn ? 'অবস্থানরত দেশ' : 'Country of Residence'}
                    </label>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#006A4E] focus:outline-none"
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
                      {bn ? 'বাংলাদেশে পরিবারের জেলা' : "Family's District in Bangladesh"}
                    </label>
                    <input
                      type="text"
                      value={homeDistrict}
                      onChange={(e) => setHomeDistrict(e.target.value)}
                      placeholder={bn ? 'যেমন: সিলেট / কুমিল্লা / ঢাকা' : 'e.g. Sylhet / Cumilla / Dhaka'}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#006A4E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-800">
                      {bn ? 'নিরাপদ যোগাযোগ (ইমেইল / ফোন)' : 'Private Contact (Email / Phone)'}
                    </label>
                    <input
                      type="text"
                      value={contactChannel}
                      onChange={(e) => setContactChannel(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#006A4E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-800">
                    {bn ? 'অগ্রাধিকার' : 'Urgency'}
                  </label>
                  <div className="mt-1.5 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setUrgency('normal')}
                      className={`min-h-[38px] rounded-lg border px-4 py-1.5 text-xs font-medium ${
                        urgency === 'normal'
                          ? 'border-[#061428] bg-[#061428] text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {bn ? 'সাধারণ' : 'Standard'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrgency('priority')}
                      className={`min-h-[38px] rounded-lg border px-4 py-1.5 text-xs font-medium ${
                        urgency === 'priority'
                          ? 'border-[#F42A41] bg-[#F42A41] text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {bn ? 'অগ্রাধিকারমূলক' : 'Priority'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-800">
                    {bn ? 'সহায়তার বিবরণ' : 'How can we help?'}
                  </label>
                  <textarea
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={
                      bn
                        ? 'আপনার পরিবারের প্রয়োজনীয় সেবার ধরন ও এলাকা সংক্ষেপে লিখুন (পাসপোর্ট/ব্যাংক পিন লিখবেন না)...'
                        : 'Describe the type of support needed in Bangladesh (do not include bank PINs or passport secrets)...'
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#006A4E] focus:outline-none"
                  />
                </div>

                {!isConfigured && (
                  <p className="text-xs text-slate-500">
                    {bn
                      ? 'প্রিভিউ মোড: লাইভ সংরক্ষণের জন্য Supabase সংযোগ প্রয়োজন।'
                      : 'Preview mode: connect Supabase to persist private requests in PostgreSQL.'}
                  </p>
                )}

                {error && (
                  <p role="alert" className="text-sm font-medium text-[#DC2626]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] rounded-lg bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#00503B] disabled:opacity-60"
                >
                  {submitting
                    ? bn
                      ? 'পাঠানো হচ্ছে...'
                      : 'Submitting...'
                    : bn
                    ? 'গোপনীয় অনুরোধ পাঠান'
                    : 'Submit Private Request'}
                </button>
              </form>
            )}
          </div>

          {/* Ecosystem Bridges: Local Services, Education, Healthcare, Emergency */}
          <div className="space-y-4 lg:col-span-5">
            <Link
              to="/modules/gramverse/services"
              className="block rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
            >
              <Sprout className="h-5 w-5 text-[#006A4E]" aria-hidden="true" />
              <h3 className="font-display mt-2.5 text-base font-bold text-slate-900">
                {bn ? 'স্থানীয় সেবা খুঁজুন (GRAMVERSE)' : 'Local Service Discovery (GRAMVERSE)'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {bn
                  ? 'দেশে থাকা পরিবারের জন্য ইলেকট্রিশিয়ান, প্লাম্বার, পরিবহন, ইন্টারনেট ও স্থানীয় দোকান খুঁজুন।'
                  : 'Find electricians, plumbers, transport, broadband, and village shops in your home district.'}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E]">
                {bn ? 'GRAMVERSE খুলুন' : 'Open GRAMVERSE'}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              to="/modules/porashona-360"
              className="block rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
            >
              <GraduationCap className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
              <h3 className="font-display mt-2.5 text-base font-bold text-slate-900">
                {bn ? 'শিক্ষা সহায়তা তথ্য (Porashona 360)' : 'Education Support (Porashona 360)'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {bn
                  ? 'পরিবারের শিক্ষার্থীদের পাঠ্যক্রম, ভর্তি প্রস্তুতি ও ডিজিটাল দক্ষতা রিসোর্স সম্পর্কে জানুন।'
                  : 'Explore bilingual curriculum guides and upcoming exam-readiness resources for students.'}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E]">
                {bn ? 'Porashona 360 দেখুন' : 'View Porashona 360'}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link
              to="/modules/digital-doctor-khana"
              className="block rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
            >
              <HeartPulse className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
              <h3 className="font-display mt-2.5 text-base font-bold text-slate-900">
                {bn
                  ? 'স্বাস্থ্যসেবা অনুসন্ধান (Digital Doctor Khana)'
                  : 'Healthcare Discovery (Digital Doctor Khana)'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {bn
                  ? 'দেশে থাকা বাবা-মা ও পরিবারের জন্য টেলিমেডিসিন ও ডিজিটাল স্বাস্থ্য রেকর্ডের প্রস্তুতি দেখুন।'
                  : 'Discover telemedicine access and privacy-first digital health records for parents at home.'}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E]">
                {bn ? 'Digital Doctor Khana দেখুন' : 'View Digital Doctor Khana'}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2 text-[#F42A41]">
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {bn ? 'বাংলাদেশ জরুরি যোগাযোগ তথ্য' : 'Bangladesh Emergency Contacts'}
                </h3>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                <li className="flex justify-between">
                  <span>{bn ? 'জাতীয় জরুরি সেবা (পুলিশ / অ্যাম্বুলেন্স / ফায়ার)' : 'National Emergency Service'}</span>
                  <strong className="font-mono-num">999</strong>
                </li>
                <li className="flex justify-between">
                  <span>{bn ? 'স্বাস্থ্য বাতায়ন (তথ্য রেফারেন্স)' : 'Health Information Helpline'}</span>
                  <strong className="font-mono-num">16263</strong>
                </li>
                <li className="flex justify-between">
                  <span>{bn ? 'নারী ও শিশু সহায়তা (তথ্য রেফারেন্স)' : 'Women & Children Helpline'}</span>
                  <strong className="font-mono-num">109</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </ProbashiShell>
  );
}
