import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Globe2, HeartHandshake, PhoneCall, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { PROBASHI_CORE_SERVICES, TOP_8_COUNTRIES } from '../../data/probashiData';
import { ProbashiShell } from '../../components/ProbashiShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';

const HERO_IMAGE = '/src/assets/images/module_probashi_connect_1795992198440.jpg';

export function ProbashiHomePage() {
  const { language, pick } = useLanguage();
  const navigate = useNavigate();
  const bn = language === 'bn';
  const [selectedCountry, setSelectedCountry] = useState('uae');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleGoCountry = () => {
    navigate(`/modules/probashi-connect/country/${selectedCountry}`);
  };

  return (
    <ProbashiShell>
      {/* Expatriate-Focused Deep Navy Hero */}
      <section className="bg-[#061428] py-14 text-white lg:py-18">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#67E8F9]">
                {bn
                  ? 'BANGLAVERSE · প্রবাসী বাংলাদেশি ও পরিবার প্ল্যাটফর্ম'
                  : 'BANGLAVERSE · Global Bangladeshi Expatriate Hub'}
              </p>
              <h1
                className="font-display text-balance mt-3 font-extrabold tracking-tight text-white"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', lineHeight: 1.15 }}
              >
                {bn
                  ? 'বিদেশে প্রবাসী তথ্য, জরুরি নির্দেশনা ও দেশে পরিবারের পাশে থাকার ডিজিটাল সেতু'
                  : 'Country guidance, emergency essentials, and family support for Bangladeshis worldwide'}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {bn
                  ? 'শীর্ষ ৮টি প্রবাসী গন্তব্যের তথ্য, দূতাবাস ডিরেক্টরি, পাসপোর্ট-ভিসা-রেমিট্যান্স নির্দেশিকা এবং বাংলাদেশে থাকা পরিবারের জন্য গোপনীয় সহায়তা সেবা।'
                  : 'Explore top 8 diaspora hubs, embassy directories, passport/visa/remittance checklists, and privacy-first family support bridging back home.'}
              </p>

              {/* Country Selector Bar */}
              <div className="mt-7 flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-2.5">
                  <Globe2 className="ml-1 h-4 w-4 shrink-0 text-[#67E8F9]" aria-hidden="true" />
                  <select
                    aria-label={bn ? 'প্রবাসী দেশ নির্বাচন করুন' : 'Select destination country'}
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#0C2240] px-3 text-sm text-white focus:border-[#06B6D4] focus:outline-none"
                  >
                    {TOP_8_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {pick(c.name)} — {pick(c.region)}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleGoCountry}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] whitespace-nowrap shrink-0"
                >
                  <span>{bn ? 'দেশের পেজ খুলুন' : 'Open Country Guide'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0C2240]">
                <img
                  src={HERO_IMAGE}
                  alt={bn ? 'প্রবাসী বাংলাদেশি পেশাজীবী পরিবারের সাথে যুক্ত হচ্ছেন' : 'Probashi Connect global hub'}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] space-y-14 px-4 py-12 sm:px-6 lg:py-16">
        {/* Mandatory Non-Government-Affiliation Disclaimer */}
        <SampleDataNotice
          tone="disclaimer"
          title={bn ? 'স্বাধীন তথ্য নির্দেশিকা (সরকারি সেবা নয়)' : 'Independent Informational Platform (Not Government-Affiliated)'}
          body={
            bn
              ? 'Probashi Connect একটি স্বাধীন তথ্য ও কমিউনিটি সহায়তা প্ল্যাটফর্ম। এটি কোনো সরকারি মন্ত্রণালয়, দূতাবাস বা কনস্যুলেটের অফিসিয়াল ওয়েবসাইট নয়। পাসপোর্ট, ভিসা বা আইনি আবেদনের আগে সর্বদা সংশ্লিষ্ট দেশের অফিসিয়াল সরকারি পোর্টালে তথ্য যাচাই করুন।'
              : 'Probashi Connect provides independent informational guidance and community support. It is not affiliated with any government agency, embassy, or consulate. Always verify legal, visa, and passport procedures directly on official government portals.'
          }
        />

        {/* Top 8 Diaspora Country Cards */}
        <section aria-labelledby="pc-countries-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? 'শীর্ষ ৮টি প্রবাসী গন্তব্য' : 'Top 8 Diaspora Hubs'}
              </p>
              <h2
                id="pc-countries-heading"
                className="font-display mt-1 text-2xl font-bold text-slate-900"
              >
                {bn ? 'দেশভিত্তিক প্রবাসী তথ্যকেন্দ্র' : 'Country-Wise Information Hubs'}
              </h2>
            </div>
            <Link
              to="/modules/probashi-connect/countries"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:text-[#00503B]"
            >
              <span>{bn ? 'সব দেশ ও দূতাবাস দেখুন' : 'All countries & embassies'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOP_8_COUNTRIES.map((country) => (
              <Link
                key={country.code}
                to={`/modules/probashi-connect/country/${country.code}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono-num font-semibold text-[#061428]">{country.iso}</span>
                    <span>{pick(country.region)}</span>
                  </div>
                  <h3 className="font-display mt-2 text-base font-bold text-slate-900 group-hover:text-[#006A4E]">
                    {pick(country.name)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {pick(country.overview)}
                  </p>
                </div>
                <p className="mt-4 border-t border-slate-100 pt-3 font-mono-num text-[11px] text-slate-500">
                  {bn ? 'জরুরি: ' : 'Emergency: '}
                  {country.emergencyNumber}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* 10 Core Service Categories */}
        <section aria-labelledby="pc-services-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? '১০টি সমন্বিত সেবা বিভাগ' : '10 Core Expatriate Services'}
              </p>
              <h2
                id="pc-services-heading"
                className="font-display mt-1 text-2xl font-bold text-slate-900"
              >
                {bn ? 'প্রবাসী কানেক্ট মূল সেবাসমূহ' : 'Core Service Categories'}
              </h2>
            </div>
            <Link
              to="/modules/probashi-connect/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:text-[#00503B]"
            >
              <span>{bn ? 'সব গাইড ও কমিউনিটি খুলুন' : 'Explore all 10 guides'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROBASHI_CORE_SERVICES.map((srv) => (
              <Link
                key={srv.id}
                to={srv.relatedRoute ?? `/modules/probashi-connect/services?guide=${srv.id}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#006A4E]"
              >
                <div>
                  <span className="font-mono-num text-xs font-semibold text-[#006A4E]">
                    {srv.index}
                  </span>
                  <h3 className="font-display mt-2 text-sm font-bold text-slate-900">
                    {pick(srv.title)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {pick(srv.summary)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Emergency Information & Family Support Split */}
        <section className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-12 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-6">
            <div className="flex items-center gap-2.5 text-[#F42A41]">
              <PhoneCall className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'জরুরি তথ্য ও দ্রুত নির্দেশিকা' : 'Emergency Information Quick Reference'}
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {bn
                ? 'বিদেশে জীবনহানিকর বা জরুরি চিকিৎসা/আইনশৃঙ্খলা পরিস্থিতিতে সরাসরি স্থানীয় জরুরি নম্বরে কল করুন:'
                : 'In any immediate medical, fire, or safety emergency abroad, call local emergency services first:'}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <dt className="text-slate-500">{bn ? 'বাংলাদেশ জাতীয় জরুরি' : 'Bangladesh National'}</dt>
                <dd className="font-mono-num mt-1 text-base font-bold text-slate-900">999</dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <dt className="text-slate-500">UAE / UK / MY / QA</dt>
                <dd className="font-mono-num mt-1 text-base font-bold text-slate-900">999</dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <dt className="text-slate-500">Saudi Arabia / USA</dt>
                <dd className="font-mono-num mt-1 text-base font-bold text-slate-900">911</dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <dt className="text-slate-500">Italy / EU</dt>
                <dd className="font-mono-num mt-1 text-base font-bold text-slate-900">112</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-[#061428] p-6 text-white lg:col-span-6">
            <div>
              <div className="flex items-center gap-2.5 text-[#67E8F9]">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold">
                  {bn ? 'পরিবার সহায়তা ও গোপনীয়তা' : 'Private Family Support'}
                </span>
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold text-white">
                {bn
                  ? 'দেশে থাকা পরিবারের জন্য নিরাপদ সহায়তা সমন্বয়'
                  : 'Coordinate care and services for your family in Bangladesh'}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {bn
                  ? 'ব্যক্তিগত পরিবার সহায়তা অনুরোধ জমা দিন এবং GRAMVERSE স্থানীয় সেবা, Porashona 360 শিক্ষা ও Digital Doctor Khana স্বাস্থ্যসেবার সাথে সহজে যুক্ত হোন।'
                  : 'Submit strictly private family assistance requests and connect directly to GRAMVERSE local services, Porashona 360 education, and Digital Doctor Khana healthcare.'}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/modules/probashi-connect/family-support"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#00825F]"
              >
                <span>{bn ? 'পরিবার সহায়তা খুলুন' : 'Open Family Support'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/dashboard/expatriate"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/25 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'প্রবাসী প্রোফাইল' : 'Expatriate Profile'}</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </ProbashiShell>
  );
}
