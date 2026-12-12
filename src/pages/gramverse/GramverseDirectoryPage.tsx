import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Database,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { SAMPLE_LOCAL_SERVICES, SAMPLE_VILLAGE_PROFILES } from '../../data/gramverseData';
import type { SampleVillageProfile } from '../../types/ecosystem';
import { GramverseShell } from '../../components/GramverseShell'; import { SampleDataNotice } from '../../components/SampleDataNotice';
import { DetailDrawer } from '../../components/DetailDrawer';
import { CascadingLocationSelector } from '../../components/CascadingLocationSelector';
import { fetchLocationStats, searchBangladeshLocations } from '../../lib/locationRepo';
import {
  EMPTY_PROFILE_LOCATION,
  type BangladeshLocationLevel,
  type LocationBranch,
  type LocationSearchHit,
  type LocationStatsResponse,
  type ProfileLocationSelection,
} from '../../types/location';

const LEVEL_LABELS: Record<BangladeshLocationLevel, { bn: string; en: string }> = {
  division: { bn: 'বিভাগ', en: 'Division' },
  district: { bn: 'জেলা', en: 'District' },
  upazila: { bn: 'উপজেলা', en: 'Upazila' },
  city_corporation: { bn: 'সিটি কর্পোরেশন', en: 'City Corp' },
  municipality: { bn: 'পৌরসভা', en: 'Municipality' },
  thana: { bn: 'থানা', en: 'Thana' },
  union: { bn: 'ইউনিয়ন', en: 'Union' },
  ward: { bn: 'ওয়ার্ড', en: 'Ward' },
  mouza: { bn: 'মৌজা', en: 'Mouza' },
  village: { bn: 'গ্রাম', en: 'Village' },
  mahalla: { bn: 'মহল্লা', en: 'Mahalla' },
  locality: { bn: 'এলাকা / ডাকঘর', en: 'Locality' },
};

const QUICK_SEARCH_EXAMPLES = [
  { labelBn: 'ঢাকা', labelEn: 'Dhaka', q: 'Dhaka' },
  { labelBn: 'টাঙ্গাইল', labelEn: 'Tangail', q: 'Tangail' },
  { labelBn: 'সখীপুর', labelEn: 'Sakhipur', q: 'সখীপুর' },
  { labelBn: 'চট্টগ্রাম', labelEn: 'Chattogram', q: 'Chattogram' },
  { labelBn: 'সিলেট', labelEn: 'Sylhet', q: 'Sylhet' },
  { labelBn: 'BD3093', labelEn: 'BD3093', q: 'BD3093' },
];

export function GramverseDirectoryPage() {
  const { language, pick } = useLanguage();
  const bn = language === 'bn';

  // Cascading selector state
  const [selection, setSelection] = useState<ProfileLocationSelection>(EMPTY_PROFILE_LOCATION);
  const [selectedDistrictName, setSelectedDistrictName] = useState<string>('');

  // Global search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLevel, setSearchLevel] = useState<BangladeshLocationLevel | 'all'>('all');
  const [searchBranch, setSearchBranch] = useState<LocationBranch | 'all'>('all');
  const [searchHits, setSearchHits] = useState<LocationSearchHit[]>([]);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searching, setSearching] = useState(false);

  // Authoritative stats
  const [stats, setStats] = useState<LocationStatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Sample Village Spotlights filter & drawer state
  const [villageDivisionFilter, setVillageDivisionFilter] = useState<string>('all');
  const [activeVillage, setActiveVillage] = useState<SampleVillageProfile | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    let active = true;
    fetchLocationStats()
      .then((s) => active && setStats(s))
      .catch(() => undefined)
      .finally(() => active && setStatsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // Debounced server-side global location search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchHits([]);
      setSearchTotal(0);
      setSearching(false);
      return;
    }

    let active = true;
    setSearching(true);
    const timer = setTimeout(() => {
      searchBangladeshLocations({
        q: trimmed,
        level: searchLevel,
        branch: searchBranch,
        page: 1,
        pageSize: 12,
      })
        .then((res) => {
          if (!active) return;
          setSearchHits(res.hits);
          setSearchTotal(res.total);
        })
        .catch(() => {
          if (!active) return;
          setSearchHits([]);
          setSearchTotal(0);
        })
        .finally(() => active && setSearching(false));
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, searchLevel, searchBranch]);

  const handleSelectSearchHit = (hit: LocationSearchHit) => {
    setSelection(hit.selection);
    const distPart = hit.path_en.split(' → ')[2] || hit.record.name_en;
    setSelectedDistrictName(distPart);
    setSearchQuery('');
    setSearchHits([]);
  };

  const matchingServices = useMemo(() => {
    const term = (
      selectedDistrictName ||
      selection.formatted_address_en ||
      ''
    )
      .trim()
      .toLowerCase();
    if (!term) return SAMPLE_LOCAL_SERVICES.slice(0, 4);
    const tokens = term
      .split(/[,→\s]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 3);
    return SAMPLE_LOCAL_SERVICES.filter((srv) => {
      const hay = `${srv.locationPath.en} ${srv.address.en}`.toLowerCase();
      return tokens.some((tok) => hay.includes(tok));
    });
  }, [selectedDistrictName, selection.formatted_address_en]);

  const filteredVillages = useMemo(() => {
    if (villageDivisionFilter === 'all') return SAMPLE_VILLAGE_PROFILES;
    return SAMPLE_VILLAGE_PROFILES.filter((v) => v.divisionKey === villageDivisionFilter);
  }, [villageDivisionFilter]);

  const divisionTabs = [
    { key: 'all', bn: 'সব ৮ বিভাগ', en: 'All 8 Divisions' },
    { key: 'dhaka', bn: 'ঢাকা', en: 'Dhaka' },
    { key: 'chattogram', bn: 'চট্টগ্রাম', en: 'Chattogram' },
    { key: 'rajshahi', bn: 'রাজশাহী', en: 'Rajshahi' },
    { key: 'khulna', bn: 'খুলনা', en: 'Khulna' },
    { key: 'barishal', bn: 'বরিশাল', en: 'Barishal' },
    { key: 'sylhet', bn: 'সিলেট', en: 'Sylhet' },
    { key: 'rangpur', bn: 'রংপুর', en: 'Rangpur' },
    { key: 'mymensingh', bn: 'ময়মনসিংহ', en: 'Mymensingh' },
  ];

  return (
    <GramverseShell> <SampleDataNotice source="sample" />
      <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-10 sm:px-6 lg:py-14">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#006A4E]">
              {bn ? 'বাংলাদেশ জাতীয় অবস্থান ডিরেক্টরি' : 'Bangladesh National Location Directory'}
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {bn ? 'গ্রাম, ইউনিয়ন, পৌরসভা ও শহর অন্বেষণ' : 'Nationwide Rural & Urban Location Directory'}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              {bn
                ? 'সরকারি BBS জিওকোড এবং বাংলাদেশ জাতীয় পোর্টালের তথ্য অনুযায়ী বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা, ৪৯৫টি উপজেলা, ১২টি সিটি কর্পোরেশন, ৩০৯টি পৌরসভা, ৬৬টি থানা ও ৪,৫৪০টি ইউনিয়ন অনুসন্ধান ও নির্বাচন করুন।'
                : 'Explore verified official Bangladesh administrative divisions, districts, upazilas, unions, city corporations, municipalities, metropolitan thanas, wards, and postal localities in both Bengali and English.'}
            </p>
          </div>
          <Link
            to="/dashboard/profile"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#061428] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0d2444] whitespace-nowrap shrink-0"
          >
            <MapPin className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
            <span>{bn ? 'প্রোফাইলে ঠিকানা সংরক্ষণ' : 'Save to My Profile'}</span>
          </Link>
        </div>

        {/* Section 1: Global Bilingual Search */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'যেকোনো অবস্থান খুঁজুন (বাংলা / English / BBS কোড)' : 'Search Any Location in Bangladesh'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {bn
                  ? 'বাংলা নাম, ইংরেজি নাম, বিকল্প বানান (যেমন সখীপুর / Sakhipur / Chittagong) বা BBS কোড লিখে সার্চ করুন।'
                  : 'Search using Bengali names, English names, alternate spellings, aliases, or official BBS geocodes.'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  bn
                    ? 'যেমন: ঢাকা, Dhaka, Tangail, টাঙ্গাইল, সখীপুর, Sakhipur, BD3093...'
                    : 'e.g. Dhaka, ঢাকা, Tangail, Sakhipur, সখীপুর, Chattogram, BD3093...'
                }
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label={bn ? 'প্রশাসনিক স্তর ফিল্টার' : 'Filter by administrative level'}
                value={searchLevel}
                onChange={(e) => setSearchLevel(e.target.value as BangladeshLocationLevel | 'all')}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#006A4E] focus:outline-none"
              >
                <option value="all">{bn ? 'সব প্রশাসনিক স্তর' : 'All Administrative Levels'}</option>
                {(Object.keys(LEVEL_LABELS) as BangladeshLocationLevel[]).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {bn ? `${LEVEL_LABELS[lvl].bn} (${LEVEL_LABELS[lvl].en})` : `${LEVEL_LABELS[lvl].en} (${LEVEL_LABELS[lvl].bn})`}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label={bn ? 'এলাকার ধরন ফিল্টার' : 'Filter by rural or urban'}
                value={searchBranch}
                onChange={(e) => setSearchBranch(e.target.value as LocationBranch | 'all')}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-[#006A4E] focus:outline-none"
              >
                <option value="all">{bn ? 'গ্রামীণ ও শহুরে (সব)' : 'Both Rural & Urban'}</option>
                <option value="rural">{bn ? 'শুধু গ্রামীণ (উপজেলা/ইউনিয়ন)' : 'Rural Only'}</option>
                <option value="urban">{bn ? 'শুধু শহুরে (সিটি/পৌরসভা)' : 'Urban Only'}</option>
              </select>
            </div>
          </div>

          {/* Quick Example Triggers */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
            <span>{bn ? 'দ্রুত অনুসন্ধান:' : 'Try searching:'}</span>
            {QUICK_SEARCH_EXAMPLES.map((ex) => (
              <button
                key={ex.q}
                type="button"
                onClick={() => setSearchQuery(ex.q)}
                className="font-medium text-[#006A4E] hover:underline"
              >
                {bn ? ex.labelBn : ex.labelEn}
              </button>
            ))}
          </div>

          {/* Search Results Panel */}
          {searchQuery.trim().length > 0 && (
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                <span className="font-semibold">
                  {searching
                    ? bn
                      ? 'অনুসন্ধান চলছে...'
                      : 'Searching official directory...'
                    : bn
                    ? `মোট ${searchTotal}টি ফলাফল পাওয়া গেছে`
                    : `${searchTotal} matching location(s) found`}
                </span>
                {searching && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#006A4E]" />}
              </div>

              {!searching && searchHits.length === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-slate-500">
                  {bn
                    ? 'আপনার অনুসন্ধানের সাথে কোনো অবস্থান মেলেনি। বাংলা বা ইংরেজি বানান পরিবর্তন করে চেষ্টা করুন।'
                    : 'No locations matched your query. Try another Bengali or English spelling or clear the level filter.'}
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {searchHits.map((hit) => (
                    <li key={hit.record.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSearchHit(hit)}
                        className="flex w-full items-start justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {bn ? hit.record.name_bn : hit.record.name_en}
                            </span>
                            <span className="text-xs text-slate-500">
                              {bn ? hit.record.name_en : hit.record.name_bn}
                            </span>
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#006A4E]">
                              {bn
                                ? LEVEL_LABELS[hit.record.administrative_level].bn
                                : LEVEL_LABELS[hit.record.administrative_level].en}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs text-slate-600">
                            {bn ? hit.path_bn : hit.path_en}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          {hit.record.bbs_code && (
                            <p className="font-mono-num text-[11px] font-semibold text-slate-600">
                              {hit.record.bbs_code}
                            </p>
                          )}
                          <p className="mt-0.5 text-[11px] font-semibold text-[#006A4E]">
                            {bn ? 'নির্বাচন করুন →' : 'Select →'}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* Section 2: Cascading Location Explorer */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <CascadingLocationSelector
            value={selection}
            onChange={(next, meta) => {
              setSelection(next);
              if (meta?.districtNameEn !== undefined) {
                setSelectedDistrictName(meta.districtNameEn);
              }
            }}
          />
        </section>

        {/* Section 3: Authoritative Data Coverage & Transparency */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-start gap-2.5">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#006A4E]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {bn
                    ? 'সরকারি ডেটাবেজ কভারেজ ও তথ্যের উৎস'
                    : 'Authoritative Coverage & Verification Status'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {bn
                    ? 'কোনো কাল্পনিক গ্রাম, মৌজা বা ওয়ার্ড তৈরি করা হয়নি। নিচের পরিসংখ্যান প্রকৃত আমদানিকৃত সরকারি রেকর্ডের সংখ্যা দেখায়।'
                    : 'Zero fabricated records. Counts below reflect verified official records currently indexed in the directory.'}
                </p>
              </div>
            </div>

            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] hover:underline"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{bn ? 'অ্যাডমিন লোকেশন ম্যানেজমেন্ট' : 'Admin Location Management'}</span>
            </Link>
          </div>

          {statsLoading || !stats ? (
            <div className="flex items-center gap-2 py-6 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#006A4E]" />
              <span>{bn ? 'পরিসংখ্যান লোড হচ্ছে...' : 'Loading directory statistics...'}</span>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { labelBn: 'বিভাগ', labelEn: 'Divisions', count: stats.counts.division, complete: true },
                  { labelBn: 'জেলা', labelEn: 'Districts', count: stats.counts.district, complete: true },
                  { labelBn: 'উপজেলা', labelEn: 'Upazilas', count: stats.counts.upazila, complete: true },
                  { labelBn: 'সিটি কর্পোরেশন', labelEn: 'City Corps', count: stats.counts.city_corporation, complete: true },
                  { labelBn: 'পৌরসভা', labelEn: 'Municipalities', count: stats.counts.municipality, complete: true },
                  { labelBn: 'থানা', labelEn: 'Thanas', count: stats.counts.thana, complete: true },
                  { labelBn: 'ইউনিয়ন', labelEn: 'Unions', count: stats.counts.union, complete: true },
                  { labelBn: 'শহুরে ওয়ার্ড', labelEn: 'Urban Wards', count: stats.counts.ward, complete: stats.counts.ward > 0 },
                  { labelBn: 'ডাক এলাকা', labelEn: 'Localities', count: stats.counts.locality, complete: true },
                  { labelBn: 'মৌজা (BBS)', labelEn: 'Mouzas (BBS)', count: stats.counts.mouza, complete: stats.counts.mouza > 0 },
                  { labelBn: 'গ্রাম (BBS)', labelEn: 'Villages (BBS)', count: stats.counts.village, complete: stats.counts.village > 0 },
                  { labelBn: 'মহল্লা (BBS)', labelEn: 'Mahallas (BBS)', count: stats.counts.mahalla, complete: stats.counts.mahalla > 0 },
                ].map((item) => (
                  <div
                    key={item.labelEn}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-slate-600">
                        {bn ? item.labelBn : item.labelEn}
                      </span>
                      {item.complete ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#006A4E]" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      )}
                    </div>
                    <p className="font-mono-num mt-1.5 text-xl font-bold text-slate-900">
                      {item.count.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {/* Honest missing Census data note */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                <p className="font-bold">
                  {bn
                    ? 'আদমশুমারি গ্রাম, মৌজা, গ্রামীণ ওয়ার্ড ও মহল্লা আমদানি অবস্থা'
                    : 'BBS Census Villages, Mouzas, Rural Wards & Mahallas Status'}
                </p>
                <p className="mt-1 text-amber-900">
                  {bn
                    ? 'উপরোক্ত বিভাগ, জেলা, উপজেলা, সিটি কর্পোরেশন, পৌরসভা, থানা, ইউনিয়ন, সিটি ওয়ার্ড ও ডাক এলাকা সরকারি BBS COD-AB v03 এবং বাংলাদেশ জাতীয় জিওকোড উৎস থেকে যাচাইকৃতভাবে যুক্ত করা হয়েছে। সম্পূর্ণ ৮৭,০০০+ গ্রাম, মৌজা, গ্রামীণ ওয়ার্ড ও মহল্লার জন্য বাংলাদেশ পরিসংখ্যান ব্যুরো (bbs.gov.bd) ও জাতীয় জিআইএস পোর্টালের (gis.gov.bd) সরকারি Census Geo-Code CSV/Excel ফাইল অ্যাডমিন প্যানেলের "অবস্থান ব্যবস্থাপনা" থেকে যাচাই করে আমদানি করা যাবে।'
                    : 'All 8 Divisions, 64 Districts, 495 Upazilas, 12 City Corporations, 309 Municipalities, 66 Metropolitan Thanas, 4,540 Unions, 285 City Corporation Wards, and 1,349 Postal Localities are seeded from official BBS COD-AB v03 and Bangladesh National Geocode datasets. Full Census Village, Mouza, Rural Ward, and Mahalla tables remain transparently at 0 until authorized Admins import the official BBS Population Census Geo-Code CSV/Excel release via Admin → Location Management.'}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Section 4: Matching Local Services */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {selection.formatted_address_en
                  ? bn
                    ? `${selection.formatted_address_bn} — সংশ্লিষ্ট স্থানীয় সেবা`
                    : `Local services near ${selection.formatted_address_en}`
                  : bn
                  ? 'সংশ্লিষ্ট স্থানীয় সেবা'
                  : 'Matching Local Services'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {bn
                  ? 'নির্বাচিত এলাকার জন্য উপলব্ধ স্থানীয় সেবার তালিকা'
                  : 'Local service listings matched to your selected district/area'}
              </p>
            </div>
            <Link
              to={`/modules/gramverse/services${
                selectedDistrictName ? `?location=${encodeURIComponent(selectedDistrictName)}` : ''
              }`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] hover:underline"
            >
              <span>{bn ? 'সেবা ডিরেক্টরিতে দেখুন' : 'Open in Local Services'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {matchingServices.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              {bn
                ? 'এই নির্দিষ্ট এলাকার জন্য এখনো কোনো স্থানীয় সেবা যুক্ত নেই; নতুন সেবা জমা দিন বা অন্য জেলা অন্বেষণ করুন।'
                : 'No local service listings attached directly to this area yet; submit a local service or explore another district.'}
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {matchingServices.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {pick(srv.name)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{pick(srv.description)}</p>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
                    <span>{pick(srv.address)}</span>
                    <span className="font-mono-num text-slate-700">{srv.contactPhone}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 5: Featured Sample Village Spotlights Across All 8 Divisions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#006A4E]">
                {bn ? '৮ বিভাগের নমুনা গ্রাম পরিচিতি' : 'Sample Village Spotlights · All 8 Divisions'}
              </p>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                {bn
                  ? 'উল্লেখযোগ্য গ্রামীণ প্রোফাইল, ফসল ও স্থানীয় সুবিধা'
                  : 'Featured Village Overviews, Crops & Local Highlights'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {bn
                  ? 'নমুনা পরিচিতি — কোনো গ্রামের বিস্তারিত প্রোফাইল, আনুমানিক জনসংখ্যা, প্রধান ফসল ও যাতায়াত তথ্য দেখতে কার্ডে ক্লিক করুন।'
                  : 'Illustrative village spotlights (clearly marked sample). Click any card to inspect overview, highlights, crops, facilities, and access details.'}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5">
            {divisionTabs.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setVillageDivisionFilter(d.key)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  villageDivisionFilter === d.key
                    ? 'bg-white text-[#006A4E] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {bn ? d.bn : d.en}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {filteredVillages.map((vil) => (
              <article
                key={vil.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/40 p-4 transition-colors hover:border-[#006A4E]/40 hover:bg-white"
              >
                <div>
                  <p className="text-[11px] font-semibold text-[#006A4E]">
                    {pick(vil.divisionName)} · {pick(vil.districtName)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveVillage(vil)}
                    className="mt-1.5 block text-left"
                  >
                    <h3 className="font-display text-base font-bold text-slate-900 hover:text-[#006A4E]">
                      {pick(vil.villageName)}
                    </h3>
                  </button>
                  <p className="mt-1 text-xs text-slate-500">
                    {pick(vil.upazilaName)} · {pick(vil.unionName)}
                  </p>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {pick(vil.overview)}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs">
                  <span className="text-slate-500">{bn ? 'নমুনা প্রোফাইল' : 'Sample Profile'}</span>
                  <button
                    type="button"
                    onClick={() => setActiveVillage(vil)}
                    className="font-semibold text-[#006A4E] hover:underline"
                  >
                    {bn ? 'বিস্তারিত →' : 'Inspect →'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Village Spotlight Detail Drawer */}
      <DetailDrawer
        open={Boolean(activeVillage)}
        onClose={() => setActiveVillage(null)}
        kicker={
          activeVillage
            ? `${pick(activeVillage.divisionName)} · ${bn ? 'নমুনা গ্রাম প্রোফাইল' : 'Sample Village Profile'}`
            : undefined
        }
        title={activeVillage ? pick(activeVillage.villageName) : ''}
        subtitle={
          activeVillage
            ? `${pick(activeVillage.unionName)} · ${pick(activeVillage.upazilaName)} · ${pick(activeVillage.districtName)}`
            : undefined
        }
        footer={
          activeVillage && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {bn ? 'নমুনা পরিচিতি · আদমশুমারি ডেটা নয়' : 'Illustrative sample · Not official census data'}
              </span>
              <Link
                to={`/modules/gramverse/services?location=${encodeURIComponent(
                  activeVillage.districtName.en.replace(/\s+District$/i, '')
                )}`}
                onClick={() => setActiveVillage(null)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00503B]"
              >
                <span>{bn ? 'এলাকার স্থানীয় সেবা দেখুন' : 'View Local Services'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )
        }
      >
        {activeVillage && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {bn ? 'আনুমানিক জনসংখ্যা' : 'Approximate Population'}
              </p>
              <p className="font-mono-num mt-1 text-sm font-bold text-[#061428]">
                {pick(activeVillage.approximatePopulation)}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {bn ? 'গ্রামের পরিচিতি' : 'Village Overview'}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {pick(activeVillage.overview)}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {bn ? 'মূল বৈশিষ্ট্য ও পরিচিতি' : 'Key Highlights'}
              </h3>
              <ul className="mt-2 space-y-2">
                {activeVillage.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                    <span>{pick(h)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#006A4E]">
                  {bn ? 'প্রধান ফসল ও অর্থনীতি' : 'Main Crops & Economy'}
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {activeVillage.mainCrops.map((c, i) => (
                    <li key={i}>· {pick(c)}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#061428]">
                  {bn ? 'স্থানীয় প্রতিষ্ঠান ও সুবিধা' : 'Local Facilities'}
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {activeVillage.localFacilities.map((f, i) => (
                    <li key={i}>· {pick(f)}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
              <p className="font-bold text-slate-900">
                {bn ? 'যাতায়াত নির্দেশনা' : 'Access & Transport Note'}
              </p>
              <p className="mt-1 leading-relaxed">{pick(activeVillage.transportNote)}</p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </GramverseShell>
  );
}
