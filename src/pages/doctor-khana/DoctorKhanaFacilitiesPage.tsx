import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Phone,
  PhoneCall,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell';
import { DetailDrawer } from '../../components/DetailDrawer';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { useLanguage } from '../../contexts/LanguageContext';
import { BANGLADESH_DIVISIONS } from '../../data/doctorKhanaData';
import { fetchFacilitiesDirectory } from '../../lib/doctorKhanaRepo';
import type { FacilityCategory, FacilityRecord } from '../../types/doctorKhana';

export function DoctorKhanaFacilitiesPage() {
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();
  const bn = language === 'bn';

  const initialCat = (searchParams.get('category') as FacilityCategory | 'all') || 'all';
  const initialDiv = searchParams.get('division') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [facilities, setFacilities] = useState<FacilityRecord[]>([]);
  const [source, setSource] = useState<'supabase' | 'sample'>('sample');
  const [category, setCategory] = useState<FacilityCategory | 'all'>(initialCat);
  const [division, setDivision] = useState<string>(initialDiv);
  const [query, setQuery] = useState<string>(initialQuery);
  const [selectedFacility, setSelectedFacility] = useState<FacilityRecord | null>(null);
  const [drawerFacility, setDrawerFacility] = useState<FacilityRecord | null>(null);

  useEffect(() => {
    fetchFacilitiesDirectory().then((res) => {
      setFacilities(res.facilities);
      setSource(res.source);
      if (res.facilities.length > 0) {
        setSelectedFacility(res.facilities[0]);
      }
    });
  }, []);

  const categories: Array<{ key: FacilityCategory | 'all'; label: string }> = [
    { key: 'all', label: bn ? 'সকল প্রতিষ্ঠান' : 'All Facilities' },
    { key: 'hospital', label: bn ? 'হাসপাতাল' : 'Hospitals' },
    { key: 'clinic', label: bn ? 'ক্লিনিক' : 'Clinics' },
    { key: 'diagnostic_center', label: bn ? 'ডায়াগনস্টিক সেন্টার' : 'Diagnostic Centers' },
    { key: 'blood_bank', label: bn ? 'ব্লাড ব্যাংক' : 'Blood Banks' },
    { key: 'pharmacy', label: bn ? 'ফার্মেসি' : 'Pharmacies' },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facilities.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (division !== 'all' && f.division !== division) return false;
      if (!q) return true;
      const haystack = [
        f.name_bn,
        f.name_en,
        f.address_bn,
        f.address_en,
        f.district,
        f.division,
        ...f.services_bn,
        ...f.services_en,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [facilities, category, division, query]);

  const categoryLabel = (cat: FacilityCategory): string => {
    const found = categories.find((c) => c.key === cat);
    return found ? found.label : cat;
  };

  return (
    <DoctorKhanaShell>
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold text-[#006A4E]">
            {bn ? 'স্বাস্থ্যসেবা প্রতিষ্ঠান ডিরেক্টরি' : 'Healthcare Facilities Directory'}
          </p>
          <h1 className="font-display text-balance mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {bn
              ? 'হাসপাতাল, ক্লিনিক, ডায়াগনস্টিক সেন্টার, ব্লাড ব্যাংক ও ফার্মেসি'
              : 'Hospitals, Clinics, Diagnostic Centers, Blood Banks & Pharmacies'}
          </h1>

          {/* Category Tabs */}
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategory(c.key)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  category === c.key
                    ? 'bg-[#061428] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#006A4E]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search & Division Filters */}
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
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
                    ? 'প্রতিষ্ঠানের নাম, জেলা বা পরীক্ষার নাম লিখুন...'
                    : 'Search by facility name, district, or service...'
                }
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="all">{bn ? 'সব ৮ বিভাগ' : 'All 8 Divisions'}</option>
                {BANGLADESH_DIVISIONS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {bn ? d.bn : d.en}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <SampleDataNotice
          source={source}
          customMessage={
            bn
              ? 'স্বচ্ছতা নোট: নমুনা প্রতিষ্ঠানগুলোর সময়সূচি ও ফোন নম্বর যাচাইকৃত নয়। ভিজিট করার আগে সরাসরি যোগাযোগ করে সময় ও সেবা নিশ্চিত করুন।'
              : 'Transparency Note: Sample facility listings are unverified placeholders. Operating hours are displayed only when formally verified; confirm availability directly before visiting.'
          }
        />

        {/* Two-Column Directory + Structured Map-Ready Location Panel */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                {bn
                  ? 'এই ফিল্টারে কোনো প্রতিষ্ঠান পাওয়া যায়নি। অন্য বিভাগ বা ক্যাটাগরি বেছে নিন।'
                  : 'No facilities match your current filters. Try selecting All Divisions or another category.'}
              </div>
            ) : (
              filtered.map((fac) => {
                const isSelected = selectedFacility?.id === fac.id;
                return (
                  <article
                    key={fac.id}
                    onClick={() => setSelectedFacility(fac)}
                    className={`cursor-pointer rounded-xl border bg-white p-5 transition-colors ${
                      isSelected
                        ? 'border-[#006A4E] ring-1 ring-[#006A4E]/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#006A4E]">
                        {categoryLabel(fac.category)} · {fac.division}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold">
                        {fac.verification_status === 'verified' ? (
                          <>
                            <ShieldCheck className="h-3.5 w-3.5 text-[#006A4E]" aria-hidden="true" />
                            <span className="text-[#006A4E]">
                              {bn ? 'যাচাইকৃত' : 'Verified'}
                            </span>
                          </>
                        ) : (
                          <>
                            <ShieldQuestion className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                            <span className="text-amber-700">
                              {bn ? 'অযাচাইকৃত / নমুনা' : 'Unverified / Sample'}
                            </span>
                          </>
                        )}
                      </span>
                    </div>

                    <h2 className="font-display mt-1.5 text-lg font-bold text-slate-900">
                      {bn ? fac.name_bn : fac.name_en}
                    </h2>

                    <div className="mt-2 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>
                          {bn ? fac.address_bn : fac.address_en} · {fac.district}, {fac.division}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>{fac.contact_phone}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>
                          {fac.hours_verified && fac.operating_hours
                            ? fac.operating_hours
                            : bn
                            ? 'খোলার সময় যাচাই প্রক্রিয়াধীন — সরাসরি নিশ্চিত করুন'
                            : 'Operating hours pending verification — confirm directly'}
                        </span>
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-800">
                          {bn ? 'সেবাসমূহ: ' : 'Services: '}
                        </span>
                        {(bn ? fac.services_bn : fac.services_en).join(' · ')}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFacility(fac);
                          setDrawerFacility(fac);
                        }}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#006A4E] transition-colors hover:border-[#006A4E] hover:bg-[#006A4E]/5"
                      >
                        <span>{bn ? 'বিস্তারিত দেখুন' : 'Inspect Details'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Right Panel: Structured Location & Map-Ready Coordinate Slot */}
          <aside className="lg:col-span-5">
            <div className="sticky top-[132px] rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#006A4E]">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>
                  {bn ? 'অবস্থান ও ম্যাপ-প্রস্তুত প্যানেল' : 'Structured Location & Map-Ready Slot'}
                </span>
              </div>

              {selectedFacility ? (
                <div className="mt-3 space-y-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {bn ? selectedFacility.name_bn : selectedFacility.name_en}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {bn ? selectedFacility.address_bn : selectedFacility.address_en}
                    </p>
                  </div>

                  {/* Structured Coordinate Grid */}
                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
                    <div>
                      <p className="text-slate-500">{bn ? 'বিভাগ' : 'Division'}</p>
                      <p className="mt-0.5 font-semibold text-slate-900">
                        {selectedFacility.division}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{bn ? 'জেলা' : 'District'}</p>
                      <p className="mt-0.5 font-semibold text-slate-900">
                        {selectedFacility.district}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{bn ? 'অক্ষাংশ (Lat)' : 'Latitude'}</p>
                      <p className="font-mono-num mt-0.5 font-semibold text-slate-900">
                        {selectedFacility.latitude !== null
                          ? selectedFacility.latitude.toFixed(4)
                          : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{bn ? 'দ্রাঘিমাংশ (Lng)' : 'Longitude'}</p>
                      <p className="font-mono-num mt-0.5 font-semibold text-slate-900">
                        {selectedFacility.longitude !== null
                          ? selectedFacility.longitude.toFixed(4)
                          : '—'}
                      </p>
                    </div>
                  </div>

                  {/* Clean Map-Ready Visual Frame (No broken external tiles) */}
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                    <Building2 className="mx-auto h-7 w-7 text-[#006A4E]" aria-hidden="true" />
                    <p className="mt-2 text-xs font-semibold text-slate-800">
                      {bn ? 'ইন্টারেক্টিভ ম্যাপ স্লট প্রস্তুত' : 'Interactive Map Embed Slot Ready'}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                      {bn
                        ? 'ম্যাপ API কী কনফিগার করা হলে এই স্থানাঙ্ক (Lat/Lng) স্বয়ংক্রিয়ভাবে লাইভ ম্যাপে পিন হিসেবে প্রদর্শিত হবে।'
                        : 'Once a Maps API provider key is configured, these structured coordinates render directly as an interactive map pin.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div>
                      <p className="font-semibold text-slate-800">
                        {bn ? 'যোগাযোগের তথ্য:' : 'Contact Information:'}
                      </p>
                      <p className="mt-1">{selectedFacility.contact_phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrawerFacility(selectedFacility)}
                      className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-md bg-[#006A4E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
                    >
                      <span>{bn ? 'পূর্ণ বিবরণ' : 'Full Details'}</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  {bn
                    ? 'বিস্তারিত অবস্থান দেখতে বাম পাশের তালিকা থেকে একটি প্রতিষ্ঠান নির্বাচন করুন।'
                    : 'Select any facility from the list to inspect its structured location and coordinates.'}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>

      <DetailDrawer
        open={Boolean(drawerFacility)}
        onClose={() => setDrawerFacility(null)}
        kicker={
          drawerFacility
            ? `${categoryLabel(drawerFacility.category)} · ${drawerFacility.district}, ${drawerFacility.division}`
            : undefined
        }
        title={
          drawerFacility
            ? bn
              ? drawerFacility.name_bn
              : drawerFacility.name_en
            : ''
        }
        subtitle={
          drawerFacility
            ? bn
              ? drawerFacility.name_en
              : drawerFacility.name_bn
            : undefined
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="tel:999"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#F42A41] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#d82035]"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{bn ? '৯৯৯ জরুরি সেবা' : 'Call 999 Emergency'}</span>
              </a>
              <a
                href="tel:16263"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Phone className="h-3.5 w-3.5 text-[#006A4E]" aria-hidden="true" />
                <span>{bn ? '১৬২৬৩ স্বাস্থ্য বাতায়ন' : '16263 Health Line'}</span>
              </a>
            </div>
            <Link
              to="/modules/digital-doctor-khana/emergency"
              onClick={() => setDrawerFacility(null)}
              className="text-xs font-semibold text-[#006A4E] hover:underline"
            >
              {bn ? 'জরুরি যোগাযোগ নির্দেশিকা' : 'Emergency Directory'}
            </Link>
          </div>
        }
      >
        {drawerFacility && (
          <div className="space-y-5">
            {/* Verification Status Banner */}
            <div
              className={`rounded-lg border p-4 text-xs leading-relaxed ${
                drawerFacility.verification_status === 'verified'
                  ? 'border-[#006A4E]/30 bg-[#006A4E]/5 text-slate-800'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <p className="flex items-center gap-1.5 font-semibold">
                {drawerFacility.verification_status === 'verified' ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                    <span className="text-[#006A4E]">
                      {bn ? 'যাচাইকৃত স্বাস্থ্যসেবা প্রতিষ্ঠান' : 'Verified Healthcare Facility'}
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {bn
                        ? 'নমুনা ও অযাচাইকৃত ডিরেক্টরি এন্ট্রি'
                        : 'Sample & Unverified Directory Entry'}
                    </span>
                  </>
                )}
              </p>
              <p className="mt-1.5">
                {bn
                  ? 'এই প্রতিষ্ঠানের ফোন নম্বর, শয্যা, রক্তের প্রাপ্যতা বা খোলার সময় এখনও আনুষ্ঠানিকভাবে যাচাই করা হয়নি। সরাসরি উপস্থিত হওয়ার আগে স্থানীয়ভাবে নিশ্চিত করুন।'
                  : 'Phone numbers, bed availability, blood stock, and operating hours for this sample listing are not yet officially verified. Confirm directly before visiting.'}
              </p>
            </div>

            {/* Address, Contact & Hours */}
            <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white text-xs">
              <div className="p-4">
                <dt className="font-semibold text-slate-900">
                  {bn ? 'ঠিকানা ও বিভাগ' : 'Address & Division'}
                </dt>
                <dd className="mt-1 text-slate-700">
                  {bn ? drawerFacility.address_bn : drawerFacility.address_en} ·{' '}
                  {drawerFacility.district}, {drawerFacility.division}
                </dd>
              </div>
              <div className="p-4">
                <dt className="font-semibold text-slate-900">
                  {bn ? 'যোগাযোগের তথ্য' : 'Contact Information'}
                </dt>
                <dd className="mt-1 text-slate-700">{drawerFacility.contact_phone}</dd>
              </div>
              <div className="p-4">
                <dt className="font-semibold text-slate-900">
                  {bn ? 'খোলার সময়সূচি' : 'Operating Hours'}
                </dt>
                <dd className="mt-1 text-slate-700">
                  {drawerFacility.hours_verified && drawerFacility.operating_hours
                    ? drawerFacility.operating_hours
                    : bn
                    ? 'সময়সূচি যাচাই প্রক্রিয়াধীন — ভিজিটের আগে সরাসরি নিশ্চিত করুন।'
                    : 'Operating hours pending verification — please confirm directly before visiting.'}
                </dd>
              </div>
            </dl>

            {/* Full Services List */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {bn ? 'উপলব্ধ সেবাসমূহ (নমুনা)' : 'Listed Services (Illustrative)'}
              </h3>
              <ul className="mt-2.5 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white text-xs text-slate-700">
                {(bn ? drawerFacility.services_bn : drawerFacility.services_en).map((svc, idx) => (
                  <li key={idx} className="flex items-center justify-between px-4 py-2.5">
                    <span>{svc}</span>
                    <span className="text-[11px] text-slate-400">
                      {bn ? drawerFacility.services_en[idx] : drawerFacility.services_bn[idx]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Structured Coordinates */}
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
              <div>
                <p className="text-slate-500">{bn ? 'অক্ষাংশ (Latitude)' : 'Latitude'}</p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {drawerFacility.latitude !== null ? drawerFacility.latitude.toFixed(4) : '—'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">{bn ? 'দ্রাঘিমাংশ (Longitude)' : 'Longitude'}</p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {drawerFacility.longitude !== null ? drawerFacility.longitude.toFixed(4) : '—'}
                </p>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </DoctorKhanaShell>
  );
}
