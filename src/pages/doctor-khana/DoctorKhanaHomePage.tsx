import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  HeartPulse,
  MapPin,
  PhoneCall,
  Search,
  ShieldAlert,
  Stethoscope,
  Video,
} from 'lucide-react';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  BANGLADESH_DIVISIONS,
  HEALTHCARE_SPECIALTIES,
  VERIFIED_EMERGENCY_CONTACTS,
} from '../../data/doctorKhanaData';
import {
  fetchDoctorsDirectory,
  fetchFacilitiesDirectory,
  fetchHealthArticles,
} from '../../lib/doctorKhanaRepo';
import type { DoctorRecord, FacilityRecord, HealthArticleRecord } from '../../types/doctorKhana';

export function DoctorKhanaHomePage() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const bn = language === 'bn';

  const [query, setQuery] = useState('');
  const [division, setDivision] = useState('all');
  const [searchTarget, setSearchTarget] = useState<
    'doctors' | 'hospital' | 'clinic' | 'diagnostic_center'
  >('doctors');

  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [facilities, setFacilities] = useState<FacilityRecord[]>([]);
  const [articles, setArticles] = useState<HealthArticleRecord[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'sample'>('sample');
  const [heroImgBroken, setHeroImgBroken] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchDoctorsDirectory(),
      fetchFacilitiesDirectory(),
      fetchHealthArticles(),
    ]).then(([docRes, facRes, artRes]) => {
      setDoctors(docRes.doctors);
      setFacilities(facRes.facilities);
      setArticles(artRes.articles);
      setDataSource(docRes.source === 'supabase' ? 'supabase' : 'sample');
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (division !== 'all') params.set('division', division);

    if (searchTarget === 'doctors') {
      navigate(`/modules/digital-doctor-khana/doctors?${params.toString()}`);
    } else {
      params.set('category', searchTarget);
      navigate(`/modules/digital-doctor-khana/facilities?${params.toString()}`);
    }
  };

  return (
    <DoctorKhanaShell>
      {/* Prominent Verified National Emergency Bar */}
      <div className="border-b border-red-200 bg-red-50">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-red-950 sm:px-6">
          <div className="flex items-start gap-2.5 sm:items-center">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F42A41] sm:mt-0" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="font-bold">
                {bn ? 'জীবন-সংশয়ী জরুরি অবস্থায়:' : 'Life-Threatening Emergency:'}
              </strong>{' '}
              {bn
                ? 'অনলাইন উত্তরের অপেক্ষা না করে অবিলম্বে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান অথবা যাচাইকৃত সরকারি হেল্পলাইনে কল করুন — জাতীয় জরুরি সেবা ৯৯৯ · স্বাস্থ্য বাতায়ন ১৬২৬৩।'
                : 'Do not wait for online responses. Go to the nearest hospital emergency department or call verified official helplines — National Emergency 999 · Shastho Batayon 16263.'}
            </p>
          </div>
          <Link
            to="/modules/digital-doctor-khana/emergency"
            className="inline-flex items-center gap-1 font-bold text-[#B91C1C] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{bn ? 'জরুরি নির্দেশিকা দেখুন' : 'Emergency Guidance'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Deep Navy Hero with Unified Healthcare Search */}
      <section className="bg-[#061428] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-semibold text-[#67E8F9]">
                BANGLAVERSE · {bn ? 'নিরাপদ স্বাস্থ্যসেবা অনুসন্ধান ও তথ্য প্ল্যাটফর্ম' : 'Trusted Healthcare Discovery Platform'}
              </p>
              <h1 className="font-display text-balance mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {bn
                  ? 'ডিজিটাল ডাক্তার খানা — বাংলাদেশের ৮ বিভাগে নিরাপদ স্বাস্থ্যসেবা অনুসন্ধান'
                  : 'Digital Doctor Khana — Safe Healthcare Discovery Across Bangladesh'}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {bn
                  ? 'চিকিৎসক, হাসপাতাল, ক্লিনিক, ডায়াগনস্টিক সেন্টার, ব্লাড ব্যাংক ও ফার্মেসি খুঁজুন, অ্যাপয়েন্টমেন্ট অনুরোধ পাঠান এবং নির্ভরযোগ্য জনস্বাস্থ্য তথ্য পড়ুন।'
                  : 'Find doctors, hospitals, clinics, diagnostic centers, blood banks, and pharmacies across all 8 divisions, request appointments transparently, and read source-attributed health education.'}
              </p>

              {/* Unified Search Form */}
              <form
                onSubmit={handleSearch}
                className="mt-7 rounded-xl border border-white/15 bg-white/5 p-3.5"
              >
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {[
                    { key: 'doctors' as const, label: bn ? 'চিকিৎসক' : 'Doctors' },
                    { key: 'hospital' as const, label: bn ? 'হাসপাতাল' : 'Hospitals' },
                    { key: 'clinic' as const, label: bn ? 'ক্লিনিক' : 'Clinics' },
                    {
                      key: 'diagnostic_center' as const,
                      label: bn ? 'ডায়াগনস্টিক সেন্টার' : 'Diagnostics',
                    },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setSearchTarget(item.key)}
                      className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        searchTarget === item.key
                          ? 'bg-[#006A4E] text-white'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="relative sm:col-span-6">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={
                        bn
                          ? 'চিকিৎসক, বিভাগ, হাসপাতাল বা সেবা খুঁজুন...'
                          : 'Search doctor, specialty, hospital, or test...'
                      }
                      className="min-h-[44px] w-full rounded-lg border border-white/20 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#06B6D4] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={division}
                      onChange={(e) => setDivision(e.target.value)}
                      aria-label={bn ? 'বিভাগ নির্বাচন করুন' : 'Select division'}
                      className="min-h-[44px] w-full rounded-lg border border-white/20 bg-white px-3 text-sm text-slate-900 focus:border-[#06B6D4] focus:outline-none"
                    >
                      <option value="all">{bn ? 'সব ৮ বিভাগ' : 'All 8 Divisions'}</option>
                      {BANGLADESH_DIVISIONS.map((div) => (
                        <option key={div.key} value={div.key}>
                          {bn ? div.bn : div.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#006A4E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] sm:col-span-3 whitespace-nowrap shrink-0"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>{bn ? 'খুঁজুন' : 'Search'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Visual Anchor */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-white/15 bg-[#0B1F3A]">
                {!heroImgBroken ? (
                  <img
                    src="/src/assets/images/module_digital_doctor_khana_1795992200889.jpg"
                    alt={
                      bn
                        ? 'ডিজিটাল ডাক্তার খানা স্বাস্থ্যসেবা অনুসন্ধান'
                        : 'Digital Doctor Khana healthcare access'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <HeartPulse className="h-12 w-12 text-[#67E8F9]" aria-hidden="true" />
                    <p className="font-display mt-3 text-lg font-bold text-white">
                      Digital Doctor Khana
                    </p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061428]/90 via-[#061428]/50 to-transparent p-5">
                  <p className="text-xs font-medium text-slate-200">
                    {bn
                      ? 'কোনো রোগ নির্ণয় বা প্রেসক্রিপশন প্রদান করা হয় না · নিবন্ধিত চিকিৎসকের সাথে নিরাপদ সংযোগ'
                      : 'No automated diagnosis or prescriptions · Safe discovery for licensed medical care'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width Directory Snapshot Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'ভৌগোলিক আওতা' : 'Regional Coverage'}
              </p>
              <p className="font-display mt-1 text-lg font-bold text-white">
                {bn ? 'সকল ৮ বিভাগ' : 'All 8 Divisions'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'চিকিৎসক তালিকা (নমুনা)' : 'Doctor Listings (Sample)'}
              </p>
              <p className="font-mono-num mt-1 text-lg font-bold text-white">{doctors.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'হাসপাতাল ও কেন্দ্র (নমুনা)' : 'Facilities Listed (Sample)'}
              </p>
              <p className="font-mono-num mt-1 text-lg font-bold text-white">{facilities.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'যাচাইকৃত জরুরি হেল্পলাইন' : 'Verified Emergency Lines'}
              </p>
              <p className="font-mono-num mt-1 text-lg font-bold text-[#67E8F9]">999 · 16263</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6">
        {/* Healthcare Safety & Transparency Notice */}
        <SampleDataNotice
          tone="disclaimer"
          title={bn ? 'স্বাস্থ্যসেবা নিরাপত্তা ও স্বচ্ছতা ঘোষণা' : 'Healthcare Safety & Transparency Notice'}
          body={
            bn
              ? 'ডিজিটাল ডাক্তার খানা কোনো রোগ নির্ণয় করে না, ওষুধ প্রেসক্রাইব করে না এবং এআই-জেনারেটেড তথ্যকে চিকিৎসকের পরামর্শ হিসেবে উপস্থাপন করে না। যাচাইকৃত না হওয়া পর্যন্ত সকল নমুনা চিকিৎসক ও হাসপাতালের তথ্য "অযাচাইকৃত / নমুনা" হিসেবে চিহ্নিত।'
              : 'Digital Doctor Khana does not diagnose conditions, prescribe medicines, or present AI text as medical advice. Unless formally reviewed, all provider profiles and operating hours are explicitly labeled as Unverified / Sample listings.'
          }
        />

        {/* Healthcare Specialty Categories */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? 'চিকিৎসা বিভাগ অনুযায়ী খুঁজুন' : 'Browse by Specialty'}
              </p>
              <h2 className="font-display text-balance mt-1 text-2xl font-bold text-slate-900">
                {bn ? 'স্বাস্থ্যসেবা ক্যাটাগরি' : 'Healthcare Categories'}
              </h2>
            </div>
            <Link
              to="/modules/digital-doctor-khana/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{bn ? 'সব চিকিৎসক দেখুন' : 'View full doctor directory'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HEALTHCARE_SPECIALTIES.map((spec) => (
              <Link
                key={spec.key}
                to={`/modules/digital-doctor-khana/doctors?specialty=${spec.key}`}
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#006A4E]"
              >
                <div className="flex items-center gap-3">
                  <Stethoscope className="h-4 w-4 shrink-0 text-[#006A4E]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-slate-900 group-hover:text-[#006A4E]">
                    {bn ? spec.bn : spec.en}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#006A4E]" />
              </Link>
            ))}
          </div>
        </section>

        {/* Location-Based Discovery Strip (All 8 Divisions) */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? 'বিভাগভিত্তিক অনুসন্ধান' : 'Location-Based Discovery'}
              </p>
              <h2 className="font-display mt-1 text-xl font-bold text-slate-900">
                {bn
                  ? 'বাংলাদেশের ৮ বিভাগে হাসপাতাল, ক্লিনিক ও ডায়াগনস্টিক খুঁজুন'
                  : 'Explore Providers Across All 8 Divisions of Bangladesh'}
              </h2>
            </div>
            <MapPin className="h-5 w-5 text-slate-400" aria-hidden="true" />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BANGLADESH_DIVISIONS.map((div) => {
              const isHighlight = div.key === 'Dhaka' || div.key === 'Chattogram';
              return (
                <Link
                  key={div.key}
                  to={`/modules/digital-doctor-khana/facilities?division=${div.key}`}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-[#006A4E] hover:bg-white"
                >
                  <span className="font-display text-sm font-bold text-slate-900">
                    {bn ? div.bn : div.en}
                  </span>
                  <span className="mt-1 text-[11px] text-slate-500">
                    {isHighlight
                      ? bn
                        ? 'প্রধান কেন্দ্র · নমুনা তালিকা'
                        : 'Primary Hub · Sample Listings'
                      : bn
                      ? 'বিভাগীয় নমুনা তালিকা'
                      : 'Divisional Sample Listings'}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Core Service Pathways + Verified Emergency Contacts */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Core Pathways */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                to: '/modules/digital-doctor-khana/facilities',
                icon: Building2,
                title: bn ? 'হাসপাতাল, ক্লিনিক, ল্যাব, ব্লাড ব্যাংক ও ফার্মেসি' : 'Hospitals, Clinics, Labs, Blood & Pharmacy',
                desc: bn
                  ? 'ঠিকানা, সেবার তালিকা, জিপিএস স্থানাঙ্ক এবং যাচাইকৃত সময়সূচি অনুযায়ী খুঁজুন।'
                  : 'Browse 5 facility categories with structured addresses, services, and coordinates.',
              },
              {
                to: '/modules/digital-doctor-khana/appointments',
                icon: CalendarClock,
                title: bn ? 'স্বচ্ছ অ্যাপয়েন্টমেন্ট অনুরোধ' : 'Transparent Appointment Requests',
                desc: bn
                  ? 'পছন্দের তারিখ ও সময় জমা দিন—চিকিৎসক বা হাসপাতাল নিশ্চিত না করা পর্যন্ত বুকিং নিশ্চিত দাবি করা হয় না।'
                  : 'Submit preferred date & slot; status remains pending until confirmed by an authorized provider.',
              },
              {
                to: '/modules/digital-doctor-khana/telemedicine',
                icon: Video,
                title: bn ? 'টেলিমেডিসিন প্রস্তুতি কর্মক্ষেত্র' : 'Telemedicine Readiness Workspace',
                desc: bn
                  ? 'অনলাইন পরামর্শের প্রাক-অনুরোধ ও নিরাপদ রেকর্ড কাঠামো (লাইভ ভিডিও এসডিকে এখনো সংযুক্ত নয়)।'
                  : 'Pre-visit consultation request architecture; live video activates once a WebRTC provider is integrated.',
              },
              {
                to: '/modules/digital-doctor-khana/health-info',
                icon: Activity,
                title: bn ? 'নির্ভরযোগ্য জনস্বাস্থ্য তথ্য' : 'Public Health Education',
                desc: bn
                  ? '৬টি স্বাস্থ্য বিষয়ে বিশ্বস্ত সূত্র ও হালনাগাদ তারিখসহ সচেতনতামূলক নিবন্ধ।'
                  : '6 preventive & wellness topics with public health sources and last-updated dates.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
                >
                  <div>
                    <Icon className="h-5 w-5 text-[#006A4E]" aria-hidden="true" />
                    <h3 className="font-display mt-3 text-base font-bold text-slate-900 group-hover:text-[#006A4E]">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E]">
                    <span>{bn ? 'প্রবেশ করুন' : 'Open section'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Verified Emergency Box */}
          <div className="flex flex-col justify-between rounded-xl border border-red-200 bg-white p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#B91C1C]">
                <PhoneCall className="h-4 w-4 text-[#F42A41]" aria-hidden="true" />
                <span>{bn ? 'যাচাইকৃত জাতীয় জরুরি নম্বর' : 'Verified National Emergency Contacts'}</span>
              </div>
              <h2 className="font-display mt-2 text-xl font-bold text-slate-900">
                {bn ? 'জরুরি চিকিৎসা সহায়তা (২৪/৭)' : 'Emergency Medical Assistance (24/7)'}
              </h2>

              <div className="mt-4 space-y-3">
                {VERIFIED_EMERGENCY_CONTACTS.map((c) => (
                  <div key={c.number} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {bn ? c.title_bn : c.title_en}
                      </p>
                      <a
                        href={`tel:${c.number}`}
                        className="font-mono-num rounded-lg bg-[#F42A41] px-3 py-1 text-sm font-bold text-white hover:bg-[#DC2626]"
                      >
                        {c.number}
                      </a>
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-slate-600">
                      {bn ? c.operator_bn : c.operator_en}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {bn ? c.scope_bn : c.scope_en}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F42A41]" aria-hidden="true" />
              <p>
                {bn
                  ? 'বুকে তীব্র ব্যথা, শ্বাসকষ্ট, অজ্ঞান হয়ে যাওয়া বা অতিরিক্ত রক্তপাতে অনলাইনে অপেক্ষা না করে সরাসরি ইমার্জেন্সিতে যান।'
                  : 'For severe chest pain, trouble breathing, unconsciousness, or heavy bleeding, seek immediate local emergency medical care.'}
              </p>
            </div>
          </div>
        </section>

        {/* Featured Health Education Preview */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? 'সাধারণ স্বাস্থ্য সচেতনতা · রোগ নির্ণয় নয়' : 'General Health Literacy · Not Medical Diagnosis'}
              </p>
              <h2 className="font-display mt-1 text-xl font-bold text-slate-900">
                {bn ? 'সূত্র-উল্লিখিত স্বাস্থ্য নিবন্ধসমূহ' : 'Source-Attributed Health Articles'}
              </h2>
            </div>
            <Link
              to="/modules/digital-doctor-khana/health-info"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{bn ? 'সব নিবন্ধ পড়ুন' : 'Read all 6 topics'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {articles.slice(0, 3).map((art) => (
              <Link
                key={art.id}
                to={`/modules/digital-doctor-khana/health-info?article=${art.id}`}
                className="group flex flex-col justify-between rounded-lg border border-slate-200 p-4 transition-colors hover:border-[#006A4E]"
              >
                <div>
                  <p className="font-mono-num text-[11px] text-slate-500">
                    {art.category.replace('_', ' ')} · {bn ? 'হালনাগাদ:' : 'Updated:'}{' '}
                    {art.reviewed_date}
                  </p>
                  <h3 className="font-display mt-1.5 text-sm font-bold text-slate-900 group-hover:text-[#006A4E]">
                    {bn ? art.title_bn : art.title_en}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {bn ? art.summary_bn : art.summary_en}
                  </p>
                </div>
                <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                  {bn ? 'সূত্র:' : 'Source:'} {art.source_organization}
                </p>
              </Link>
            ))}
          </div>

          {dataSource === 'sample' && (
            <p className="mt-4 text-[11px] text-slate-500">
              {bn
                ? 'তথ্য উৎস: নমুনা ডিরেক্টরি (Supabase সংযুক্ত করলে লাইভ ডাটাবেস থেকে স্বয়ংক্রিয়ভাবে লোড হবে)।'
                : 'Directory Mode: Clearly labeled sample listings (auto-syncs with live Supabase tables when configured).'}
            </p>
          )}
        </section>
      </div>
    </DoctorKhanaShell>
  );
}
