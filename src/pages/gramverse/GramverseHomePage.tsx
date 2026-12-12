import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, MapPin, Search, Sprout } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import {

  SERVICE_CATEGORY_LABELS,
} from '../../data/gramverseData';
import {
  fetchAnnouncements,
  fetchCommunityPosts,
  fetchLocalServices,
} from '../../lib/ecosystemRepo';
import type {
  AnnouncementItem,
  CommunityPostItem,
  LocalServiceCategory,
  LocalServiceItem,
} from '../../types/ecosystem';
import { GramverseShell } from '../../components/GramverseShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';

const HERO_IMAGE = '/src/assets/images/module_gramverse_1795992197973.jpg';

export function GramverseHomePage() {
  const { language, pick } = useLanguage();
  const navigate = useNavigate();
  const bn = language === 'bn';

  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedUpazila, setSelectedUpazila] = useState('');
  const [selectedUnion, setSelectedUnion] = useState('');
  const [selectedVillage, setSelectedVillage] = useState(''); const [districtOptions, setDistrictOptions] = useState<any[]>([]); const [upazilaOptions, setUpazilaOptions] = useState<any[]>([]); const [unionOptions, setUnionOptions] = useState<any[]>([]); const [villageOptions, setVillageOptions] = useState<any[]>([]); const [locationsLoading, setLocationsLoading] = useState(false); useEffect(() => { let cancelled = false; const load = async (level: string, parentId: string, setter: (items: any[]) => void) => { if (level !== 'district' && !parentId) { setter([]); return; } setLocationsLoading(true); try { const params = new URLSearchParams({ level, pageSize: '200' }); if (parentId) params.set('parentId', parentId); const res = await fetch('/api/locations/children?' + params.toString()); const data = await res.json(); if (!cancelled) setter(Array.isArray(data.items) ? data.items : []); } catch { if (!cancelled) setter([]); } finally { if (!cancelled) setLocationsLoading(false); } }; load('district', '', setDistrictOptions); load('upazila', selectedDistrict, setUpazilaOptions); load('union', selectedUpazila, setUnionOptions); load('village', selectedUnion, setVillageOptions); return () => { cancelled = true; }; }, [selectedDistrict, selectedUpazila, selectedUnion]); const LOCATION_OPTIONS = [...districtOptions, ...upazilaOptions, ...unionOptions, ...villageOptions].map((item: any) => ({ id: item.id, parentId: item.parent_id ?? item.parentId ?? null, level: item.administrative_level ?? item.level, name: { bn: item.name_bn || item.name_en, en: item.name_en || item.name_bn } }));
  const [keyword, setKeyword] = useState('');

  const [services, setServices] = useState<LocalServiceItem[]>([]);
  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'sample'>('sample');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    void Promise.all([
      fetchLocalServices(),
      fetchCommunityPosts('gramverse'),
      fetchAnnouncements(),
    ]).then(([srvRes, postRes, annRes]) => {
      setServices(srvRes.data);
      setPosts(postRes.data);
      setAnnouncements(annRes.data.filter((a) => a.moduleKey !== 'probashi-connect'));
      setDataSource(srvRes.source);
    });
  }, []);

  const districts = useMemo(
    () => LOCATION_OPTIONS.filter((l) => l.level === 'district'),
    [LOCATION_OPTIONS]
  );
  const upazilas = useMemo(
    () =>
      LOCATION_OPTIONS.filter(
        (l) => l.level === 'upazila' && (!selectedDistrict || l.parentId === selectedDistrict)
      ),
    [selectedDistrict, LOCATION_OPTIONS]
  );
  const unions = useMemo(
    () =>
      LOCATION_OPTIONS.filter(
        (l) => l.level === 'union' && (!selectedUpazila || l.parentId === selectedUpazila)
      ),
    [selectedUpazila, LOCATION_OPTIONS]
  );
  const villages = useMemo(
    () =>
      LOCATION_OPTIONS.filter(
        (l) => l.level === 'village' && (!selectedUnion || l.parentId === selectedUnion)
      ),
    [selectedUnion, LOCATION_OPTIONS]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const chosenNodeId = selectedVillage || selectedUnion || selectedUpazila || selectedDistrict;
    if (chosenNodeId) {
      const node = LOCATION_OPTIONS.find((l) => l.id === chosenNodeId);
      if (node) params.set('location', node.name.en);
    }
    if (keyword.trim()) params.set('q', keyword.trim());
    navigate(`/modules/gramverse/services${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const categories = Object.keys(SERVICE_CATEGORY_LABELS) as LocalServiceCategory[];

  return (
    <GramverseShell>
      {/* Village-Focused Deep Navy Hero */}
      <section className="bg-[#061428] py-14 text-white lg:py-18">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#67E8F9]">
                {bn ? 'BANGLAVERSE · ডিজিটাল গ্রাম নেটওয়ার্ক' : 'BANGLAVERSE · Digital Village Platform'}
              </p>
              <h1
                className="font-display text-balance mt-3 font-extrabold tracking-tight text-white"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)', lineHeight: 1.15 }}
              >
                {bn
                  ? 'প্রতিটি গ্রামের স্থানীয় সেবা, কমিউনিটি ও কৃষি তথ্য এক প্ল্যাটফর্মে'
                  : 'Local services, community notices, and agriculture support for every village'}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {bn
                  ? 'জেলা, উপজেলা, ইউনিয়ন ও গ্রাম অনুযায়ী দোকান, মিস্ত্রি, পরিবহন, ইন্টারনেট, কৃষি সহায়তা এবং জরুরি স্থানীয় নোটিশ সহজেই খুঁজুন।'
                  : 'Search verified local shops, mechanics, electricians, transport, rural broadband, and community announcements by district, upazila, union, and village.'}
              </p>

              {/* Cascading Location Search Box */}
              <form
                onSubmit={handleSearch}
                className="mt-7 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <select
                    aria-label={bn ? 'জেলা নির্বাচন করুন' : 'Select district'}
                    value={selectedDistrict} disabled={locationsLoading}
                    onChange={(e) => {
                      setSelectedDistrict(e.target.value);
                      setSelectedUpazila('');
                      setSelectedUnion('');
                      setSelectedVillage('');
                    }}
                    className="min-h-[42px] rounded-lg border border-white/15 bg-[#0C2240] px-3 text-xs text-white focus:border-[#06B6D4] focus:outline-none"
                  >
                    <option value="">{bn ? 'সব জেলা' : 'All Districts'}</option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {pick(d.name)}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={bn ? 'উপজেলা নির্বাচন করুন' : 'Select upazila'}
                    value={selectedUpazila} disabled={locationsLoading || !selectedDistrict}
                    onChange={(e) => {
                      setSelectedUpazila(e.target.value);
                      setSelectedUnion('');
                      setSelectedVillage('');
                    }}
                    className="min-h-[42px] rounded-lg border border-white/15 bg-[#0C2240] px-3 text-xs text-white focus:border-[#06B6D4] focus:outline-none"
                  >
                    <option value="">{bn ? 'সব উপজেলা' : 'All Upazilas'}</option>
                    {upazilas.map((u) => (
                      <option key={u.id} value={u.id}>
                        {pick(u.name)}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={bn ? 'ইউনিয়ন নির্বাচন করুন' : 'Select union'}
                    value={selectedUnion} disabled={locationsLoading || !selectedUpazila}
                    onChange={(e) => {
                      setSelectedUnion(e.target.value);
                      setSelectedVillage('');
                    }}
                    className="min-h-[42px] rounded-lg border border-white/15 bg-[#0C2240] px-3 text-xs text-white focus:border-[#06B6D4] focus:outline-none"
                  >
                    <option value="">{bn ? 'সব ইউনিয়ন' : 'All Unions'}</option>
                    {unions.map((un) => (
                      <option key={un.id} value={un.id}>
                        {pick(un.name)}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label={bn ? 'গ্রাম নির্বাচন করুন' : 'Select village'}
                    value={selectedVillage} disabled={locationsLoading || !selectedUnion}
                    onChange={(e) => setSelectedVillage(e.target.value)}
                    className="min-h-[42px] rounded-lg border border-white/15 bg-[#0C2240] px-3 text-xs text-white focus:border-[#06B6D4] focus:outline-none"
                  >
                    <option value="">{bn ? 'সব গ্রাম' : 'All Villages'}</option>
                    {villages.map((v) => (
                      <option key={v.id} value={v.id}>
                        {pick(v.name)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder={
                        bn
                          ? 'সেবা খুঁজুন (যেমন: ইলেকট্রিশিয়ান, প্লাম্বার, কৃষি, পরিবহন)...'
                          : 'Search local services (e.g. electrician, plumber, agriculture)...'
                      }
                      className="min-h-[42px] w-full rounded-lg border border-white/15 bg-white/10 pl-9 pr-3 text-sm text-white placeholder:text-slate-300 focus:border-[#06B6D4] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-lg bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] whitespace-nowrap shrink-0"
                  >
                    {bn ? 'সেবা খুঁজুন' : 'Search Directory'}
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0C2240]">
                <img
                  src={HERO_IMAGE}
                  alt={bn ? 'গ্রামীণ ডিজিটাল সেবা ও কৃষি উদ্যোগ' : 'GRAMVERSE digital village hub'}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <div className="mx-auto max-w-[1200px] space-y-14 px-4 py-12 sm:px-6 lg:py-16">
        {dataSource === 'sample' && (
          <SampleDataNotice
            title={bn ? 'নমুনা গ্রাম ও সেবা তথ্য (Sample Records)' : 'Sample Directory Records'}
            body={
              bn
                ? 'এই ডিরেক্টরিতে প্রদর্শিত গ্রাম, সেবা ও নোটিশগুলো নমুনা হিসেবে যুক্ত রয়েছে—এগুলো কোনো সরকারি প্রশাসনিক গেজেট নয়। Supabase কনফিগার করলে আপনার লাইভ ডেটাবেজের অনুমোদিত তথ্য স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।'
                : 'Locations, services, and notices shown below are structured sample records—not official government administrative data. Once Supabase is configured, approved records load directly from PostgreSQL.'
            }
          />
        )}

        {/* Important Notices Strip */}
        <section aria-labelledby="gv-notices-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#F42A41]">
                {bn ? 'গুরুত্বপূর্ণ নোটিশ বোর্ড' : 'Important Public Notices'}
              </p>
              <h2
                id="gv-notices-heading"
                className="font-display mt-1 text-2xl font-bold text-slate-900"
              >
                {bn ? 'জরুরি ও স্থানীয় ঘোষণা' : 'Regional advisories & notices'}
              </h2>
            </div>
            <Link
              to="/modules/gramverse/community"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:text-[#00503B]"
            >
              <span>{bn ? 'সব নোটিশ ও কমিউনিটি দেখুন' : 'View all community notices'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {announcements.slice(0, 2).map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Bell
                    className={`h-3.5 w-3.5 ${
                      ann.priority === 'important' || ann.priority === 'urgent'
                        ? 'text-[#F42A41]'
                        : 'text-[#006A4E]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-700">
                    {ann.priority === 'important'
                      ? bn
                        ? 'গুরুত্বপূর্ণ'
                        : 'Important'
                      : bn
                      ? 'সাধারণ ঘোষণা'
                      : 'Notice'}
                  </span>
                  {ann.isSample && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{bn ? 'নমুনা' : 'Sample'}</span>
                    </>
                  )}
                </div>
                <h3 className="font-display mt-2 text-base font-bold text-slate-900">
                  {pick(ann.title)}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{pick(ann.body)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Local Service Directory Categories + Featured Providers */}
        <section aria-labelledby="gv-services-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? '৯টি স্থানীয় সেবা বিভাগ' : '9 Local Service Categories'}
              </p>
              <h2
                id="gv-services-heading"
                className="font-display mt-1 text-2xl font-bold text-slate-900"
              >
                {bn ? 'স্থানীয় সেবা ডিরেক্টরি' : 'Local Service Directory'}
              </h2>
            </div>
            <Link
              to="/modules/gramverse/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:text-[#00503B]"
            >
              <span>{bn ? 'সম্পূর্ণ ডিরেক্টরি খুলুন' : 'Open full directory'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Interactive 9-Category Quick Filter Strip */}
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat}
                to={`/modules/gramverse/services?category=${cat}`}
                className="min-h-[38px] inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#006A4E] hover:text-[#006A4E] whitespace-nowrap"
              >
                {pick(SERVICE_CATEGORY_LABELS[cat])}
              </Link>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {services.slice(0, 6).map((srv) => (
              <article
                key={srv.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#006A4E]">
                      {pick(SERVICE_CATEGORY_LABELS[srv.category])}
                    </span>
                    {srv.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{bn ? 'নমুনা' : 'Sample'}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display mt-2 text-base font-bold text-slate-900">
                    {pick(srv.name)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {pick(srv.description)}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{pick(srv.locationPath)}</span>
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="font-mono-num text-slate-700">{srv.contactPhone}</span>
                    <Link
                      to={`/modules/gramverse/services?highlight=${srv.id}`}
                      className="font-semibold text-[#006A4E] hover:underline"
                    >
                      {bn ? 'বিস্তারিত' : 'Details'}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Community Updates & Agriculture Gateway Split */}
        <section className="grid grid-cols-1 gap-8 border-t border-slate-200 pt-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {bn ? 'সাম্প্রতিক কমিউনিটি আপডেট' : 'Latest Community Updates'}
              </h2>
              <Link
                to="/modules/gramverse/community"
                className="text-xs font-semibold text-[#006A4E] hover:underline"
              >
                {bn ? 'সব পোস্ট দেখুন' : 'View all posts'}
              </Link>
            </div>
            <div className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200">
              {posts.slice(0, 3).map((post) => (
                <div key={post.id} className="py-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{pick(post.locationLabel)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.authorLabel}</span>
                  </div>
                  <h3 className="font-display mt-1 text-base font-semibold text-slate-900">
                    {pick(post.title)}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{pick(post.body)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Village Directory & Agriculture Quick Panels */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <MapPin className="h-5 w-5 text-[#006A4E]" aria-hidden="true" />
              <h2 className="font-display mt-3 text-lg font-bold text-slate-900">
                {bn ? '৫-স্তরের গ্রাম ডিরেক্টরি' : '5-Level Village Directory'}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {bn
                  ? 'বিভাগ থেকে জেলা, উপজেলা, ইউনিয়ন এবং গ্রাম পর্যন্ত কাঠামোবদ্ধ প্রশাসনিক তালিকা অন্বেষণ করুন।'
                  : 'Browse structured sample records across Divisions, Districts, Upazilas, Unions, and Villages.'}
              </p>
              <Link
                to="/modules/gramverse/directory"
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#061428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#006A4E]"
              >
                <span>{bn ? 'ডিরেক্টরি অন্বেষণ করুন' : 'Explore Directory'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <Sprout className="h-5 w-5 text-[#006A4E]" aria-hidden="true" />
              <h2 className="font-display mt-3 text-lg font-bold text-slate-900">
                {bn ? 'কৃষি সহায়তা ও কৃষক প্রোফাইল' : 'Agriculture Support Hub'}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {bn
                  ? 'ফসলের মৌসুমি তথ্য, চাষাবাদ গাইড, কৃষি সেবা ডিরেক্টরি, কৃষক প্রোফাইল ও কৃষি সংবাদ এক জায়গায়।'
                  : 'Explore seasonal crop info, farming guides, agricultural services, farmer profiles, and regional agri briefs.'}
              </p>
              <Link
                to="/modules/gramverse/agriculture"
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-[#006A4E] hover:text-[#006A4E]"
              >
                <span>{bn ? 'কৃষি হাব খুলুন' : 'Open Agriculture Hub'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </GramverseShell>
  );
}
