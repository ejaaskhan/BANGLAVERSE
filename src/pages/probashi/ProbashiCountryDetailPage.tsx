import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  CheckSquare,
  FileCheck2,
  HeartHandshake,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  Square,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { getCountryByCode, SAMPLE_EMBASSIES, TOP_8_COUNTRIES } from '../../data/probashiData';
import { fetchCountries, fetchEmbassyDirectory, fetchSavedServices, toggleSavedService } from '../../lib/ecosystemRepo';
import type { CountryInfo, EmbassyItem } from '../../types/ecosystem';
import { ProbashiShell } from '../../components/ProbashiShell';
import { DetailDrawer } from '../../components/DetailDrawer';
import { SampleDataNotice } from '../../components/SampleDataNotice';

const CHECKLIST_STORAGE_PREFIX = 'banglaverse_probashi_doc_check_';

function loadCheckedIndices(code: string): number[] {
  try {
    const raw = window.localStorage.getItem(`${CHECKLIST_STORAGE_PREFIX}${code}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

export function ProbashiCountryDetailPage() {
  const { code } = useParams<{ code: string }>();
  const { language, pick } = useLanguage();
  const { user } = useAuth();
  const bn = language === 'bn';

  const [dbCountry, setDbCountry] = useState<CountryInfo | undefined>(undefined);
  const [dbMissions, setDbMissions] = useState<EmbassyItem[]>([]);
  const [dbSource, setDbSource] = useState<'supabase' | 'sample'>('sample');
  const country = dbCountry ?? getCountryByCode(code);
  const [isSaved, setIsSaved] = useState(false);
  const [checkedDocs, setCheckedDocs] = useState<number[]>([]);
  const [activeEmbassy, setActiveEmbassy] = useState<EmbassyItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([fetchCountries(), fetchEmbassyDirectory()]).then(([countriesRes, embRes]) => {
      if (cancelled) return;
      setDbCountry(countriesRes.data.find((c) => c.code === code));
      setDbMissions(embRes.data.filter((m) => m.countryCode === code));
      setDbSource(countriesRes.source === 'supabase' && embRes.source === 'supabase' ? 'supabase' : 'sample');
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (!country) return;
    setCheckedDocs(loadCheckedIndices(country.code));
    void fetchSavedServices(user?.id ?? null).then((res) => {
      setIsSaved(res.data.some((s) => s.item_type === 'country' && s.item_id === country.code));
    });
  }, [code, country?.code, user?.id]);

  if (!country) {
    return (
      <ProbashiShell>
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {bn ? 'দেশটি পাওয়া যায়নি' : 'Country guide not found'}
          </h1>
          <Link
            to="/modules/probashi-connect/countries"
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{bn ? 'সব দেশে ফিরে যান' : 'Back to countries'}</span>
          </Link>
        </div>
      </ProbashiShell>
    );
  }

  const missions = dbMissions.length > 0 ? dbMissions : SAMPLE_EMBASSIES.filter((e) => e.countryCode === country.code);
  const checklistItems = country.documentChecklist ?? [];

  const handleToggleChecklist = (idx: number) => {
    setCheckedDocs((prev) => {
      const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      try {
        window.localStorage.setItem(`${CHECKLIST_STORAGE_PREFIX}${country.code}`, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleResetChecklist = () => {
    setCheckedDocs([]);
    try {
      window.localStorage.removeItem(`${CHECKLIST_STORAGE_PREFIX}${country.code}`);
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleSave = async () => {
    const res = await toggleSavedService(user?.id ?? null, {
      item_type: 'country',
      item_id: country.code,
      item_title_bn: country.name.bn,
      item_title_en: country.name.en,
      item_route: `/modules/probashi-connect/country/${country.code}`,
    });
    setIsSaved(res.saved);
  };

  const guideSections = [
    {
      index: '01',
      title: bn ? 'পাসপোর্ট ও নথিপত্র নির্দেশিকা' : 'Passport & Document Guidance',
      body: pick(country.passportGuide),
    },
    {
      index: '02',
      title: bn ? 'ভিসা ও ইমিগ্রেশন তথ্য' : 'Visa & Immigration Information',
      body: pick(country.visaGuide),
    },
    {
      index: '03',
      title: bn ? 'বৈধ রেমিট্যান্স নির্দেশিকা' : 'Remittance Guidance',
      body: pick(country.remittanceGuide),
    },
    {
      index: '04',
      title: bn ? 'চাকরি ও দক্ষতা উন্নয়ন' : 'Job & Skill Development',
      body: pick(country.jobSkillGuide),
    },
    {
      index: '05',
      title: bn ? 'ভ্রমণ ও বিমানবন্দর প্রস্তুতি' : 'Travel Guidance',
      body: pick(country.travelGuide),
    },
    {
      index: '06',
      title: bn ? 'প্রবাসী কমিউনিটি টিপস' : 'Expatriate Community Notes',
      body: pick(country.communityTip),
    },
  ];

  return (
    <ProbashiShell>
      {/* Country Header Banner */}
      <section className="bg-[#061428] py-12 text-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <Link
            to="/modules/probashi-connect/countries"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{bn ? 'সব প্রবাসী গন্তব্য' : 'All 8 Country Hubs'}</span>
          </Link>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#67E8F9]">
                <span className="font-mono-num font-semibold">{country.iso}</span>
                <span aria-hidden="true">·</span>
                <span>{pick(country.region)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{country.currencyCode}</span>
              </div>
              <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {pick(country.name)}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                {pick(country.overview)}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs">
                <p className="flex items-center gap-1.5 text-slate-300">
                  <PhoneCall className="h-3.5 w-3.5 text-[#F42A41]" aria-hidden="true" />
                  <span>{bn ? 'স্থানীয় জরুরি নম্বর' : 'Local Emergency Number'}</span>
                </p>
                <p className="font-mono-num mt-1 text-base font-bold text-white">
                  {country.emergencyNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleToggleSave()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current text-[#67E8F9]' : ''}`} />
                <span>
                  {isSaved
                    ? bn
                      ? 'প্রিয় তালিকায় সংরক্ষিত'
                      : 'Saved to Favorites'
                    : bn
                    ? 'এই দেশটি সংরক্ষণ করুন'
                    : 'Save Country'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        <SampleDataNotice
          tone="disclaimer"
          title={bn ? 'স্বাধীন তথ্যমূলক নির্দেশিকা (সরকারি ওয়েবসাইট নয়)' : 'Independent Informational Guide (No Official Government Affiliation)'}
          body={
            bn
              ? 'BANGLAVERSE কোনো সরকারি মন্ত্রণালয় বা দূতাবাসের অফিসিয়াল পোর্টাল নয়। এই পেজের পাসপোর্ট, ভিসা, রেমিট্যান্স ও দূতাবাস তথ্য সাধারণ প্রস্তুতির জন্য। চূড়ান্ত আবেদন ও ফির জন্য সংশ্লিষ্ট দেশের অফিসিয়াল সরকারি পোর্টাল যাচাই করুন।'
              : 'BANGLAVERSE is an independent informational hub and has no official government affiliation. Verify binding visa rules, fees, and embassy appointments directly on official government websites.'
          }
        />

        {/* Interactive Passport & Document Checklist */}
        {checklistItems.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-[#006A4E]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {bn ? 'পাসপোর্ট ও নথিপত্র প্রস্তুতি চেকলিস্ট' : 'Interactive Passport & Document Checklist'}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {bn
                      ? 'আপনার প্রস্তুত নথিগুলোতে টিক দিন — অগ্রগতি আপনার ব্রাউজারে সংরক্ষিত থাকবে।'
                      : 'Tick off documents you have prepared — progress is saved locally in your browser.'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-num text-xs font-bold text-[#006A4E]">
                  {checkedDocs.length} / {checklistItems.length} {bn ? 'সম্পন্ন' : 'ready'}
                </span>
                {checkedDocs.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetChecklist}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{bn ? 'রিসেট' : 'Reset'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {checklistItems.map((item, idx) => {
                const checked = checkedDocs.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleToggleChecklist(idx)}
                    className={`flex min-h-[48px] items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      checked
                        ? 'border-[#006A4E]/40 bg-emerald-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className={`text-xs leading-relaxed sm:text-sm ${checked ? 'line-through opacity-75' : ''}`}>
                      {pick(item)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Structured Country Highlights: Visa Types, Formal Remittance, Skills, Emergency */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {country.visaTypes && country.visaTypes.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#006A4E]">
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'প্রধান ভিসা ও ওয়ার্ক পারমিট ধরন' : 'Key Visa & Work Permit Pathways'}</span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {country.visaTypes.map((v, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                    <span>{pick(v)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {country.remittanceChannels && country.remittanceChannels.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#006A4E]">
                <Wallet className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'অনুমোদিত রেমিট্যান্স চ্যানেল' : 'Regulated Remittance Channels'}</span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {country.remittanceChannels.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                    <span>{pick(r)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {country.skillTips && country.skillTips.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#061428]">
                <Briefcase className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                <span>{bn ? 'প্রবাসী চাকরি ও দক্ষতা টিপস' : 'Overseas Job & Skill Tips'}</span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {country.skillTips.map((s, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                    <span>{pick(s)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {country.emergencyContacts && country.emergencyContacts.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'জরুরি যোগাযোগ ও হেল্পলাইন' : 'Emergency & Labor Helplines'}</span>
              </div>
              <dl className="mt-4 divide-y divide-slate-100">
                {country.emergencyContacts.map((ec, i) => (
                  <div key={i} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                    <div>
                      <dt className="text-sm font-semibold text-slate-900">{pick(ec.label)}</dt>
                      <dd className="text-xs text-slate-500">{pick(ec.note)}</dd>
                    </div>
                    <span className="font-mono-num shrink-0 text-sm font-extrabold text-[#B91C1C]">
                      {ec.number}
                    </span>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        {/* 6 Structured Country Guidance Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {guideSections.map((sec) => (
            <div
              key={sec.index}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <span className="font-mono-num text-xs font-semibold text-[#006A4E]">
                {sec.index}
              </span>
              <h2 className="font-display mt-2 text-lg font-bold text-slate-900">{sec.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{sec.body}</p>
            </div>
          ))}
        </div>

        {/* Embassy / Consulate Entries for This Country */}
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-[#061428]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'দূতাবাস ও কনস্যুলেট তথ্য (নমুনা প্রিভিউ)' : 'Embassy & Consulate Info (Preview)'}
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {bn ? 'বিস্তারিত কনস্যুলার সেবা দেখতে ক্লিক করুন' : 'Click any mission card for consular details'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {missions.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]/40"
              >
                <div>
                  <p className="text-xs font-medium text-[#006A4E]">{pick(m.city)}</p>
                  <button
                    type="button"
                    onClick={() => setActiveEmbassy(m)}
                    className="mt-1 block text-left"
                  >
                    <h3 className="font-display text-base font-bold text-slate-900 hover:text-[#006A4E]">
                      {pick(m.missionName)}
                    </h3>
                  </button>
                  <p className="mt-2 text-sm text-slate-600">{pick(m.addressGuidance)}</p>
                  <p className="mt-2 text-xs text-slate-500">{pick(m.serviceHours)}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-500">{bn ? 'সরকারি পোর্টাল নয়' : 'Non-official preview'}</span>
                  <button
                    type="button"
                    onClick={() => setActiveEmbassy(m)}
                    className="font-semibold text-[#006A4E] hover:underline"
                  >
                    {bn ? 'কনস্যুলার বিস্তারিত →' : 'View Consular Details →'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Family Support Callout + Country Switcher */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-[#006A4E]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'বাংলাদেশে থাকা পরিবারের জন্য সহায়তা প্রয়োজন?' : 'Need support for your family in Bangladesh?'}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {country.familySupportNote
                  ? pick(country.familySupportNote)
                  : bn
                  ? 'গোপনীয় পরিবার সহায়তা অনুরোধ পাঠান অথবা GRAMVERSE স্থানীয় সেবা খুঁজুন।'
                  : 'Submit a private family assistance request or browse verified local services via GRAMVERSE.'}
              </p>
            </div>
          </div>
          <Link
            to={`/modules/probashi-connect/family-support?country=${country.code}`}
            className="min-h-[44px] inline-flex items-center rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00503B] whitespace-nowrap shrink-0"
          >
            {bn ? 'পরিবার সহায়তা' : 'Family Support'}
          </Link>
        </div>

        {/* Quick Switcher to Other 7 Hubs */}
        <div className="border-t border-slate-200 pt-8">
          <h3 className="font-display text-sm font-bold text-slate-900">
            {bn ? 'অন্যান্য প্রবাসী গন্তব্য দেখুন' : 'Switch to another country hub'}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {TOP_8_COUNTRIES.filter((c) => c.code !== country.code).map((other) => (
              <Link
                key={other.code}
                to={`/modules/probashi-connect/country/${other.code}`}
                className="min-h-[38px] inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#006A4E] hover:text-[#006A4E]"
              >
                {pick(other.name)}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Embassy / Consulate Detail Drawer */}
      <DetailDrawer
        open={Boolean(activeEmbassy)}
        onClose={() => setActiveEmbassy(null)}
        kicker={bn ? 'দূতাবাস ও কনস্যুলেট প্রিভিউ' : 'Embassy & Consulate Info Preview'}
        title={activeEmbassy ? pick(activeEmbassy.missionName) : ''}
        subtitle={activeEmbassy ? `${pick(activeEmbassy.city)} · ${pick(country.name)}` : undefined}
        footer={
          <p className="text-xs text-slate-600">
            {bn
              ? 'ডিসক্লেইমার: BANGLAVERSE কোনো সরকারি দূতাবাস বা মন্ত্রণালয়ের সাথে যুক্ত নয়। অ্যাপয়েন্টমেন্ট ও ফি সর্বদা অফিসিয়াল সরকারি সাইটে যাচাই করুন।'
              : 'Disclaimer: BANGLAVERSE is not affiliated with any government embassy or ministry. Always confirm appointments and fees on official portals.'}
          </p>
        }
      >
        {activeEmbassy && (
          <div className="space-y-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              {pick(activeEmbassy.helplineNote)}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {bn ? 'অবস্থান ও অ্যাপয়েন্টমেন্ট নির্দেশনা' : 'Address & Appointment Guidance'}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {pick(activeEmbassy.addressGuidance)}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {bn ? 'সম্ভাব্য অফিস সময়সূচি' : 'Typical Service Hours'}
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {pick(activeEmbassy.serviceHours)}
              </p>
            </div>

            {activeEmbassy.servicesList && activeEmbassy.servicesList.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#006A4E]">
                  {bn ? 'সাধারণ কনস্যুলার সেবাসমূহ' : 'Typical Consular Services'}
                </h3>
                <ul className="mt-3 space-y-2">
                  {activeEmbassy.servicesList.map((srv, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                      <span>{pick(srv)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>
    </ProbashiShell>
  );
}
