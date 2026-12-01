import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  loadUnifiedSearchIndex,
  type UnifiedSearchCategory,
  type UnifiedSearchItem,
} from '../lib/unifiedSearchRepo';
import type { ModuleSlug } from '../types/database';

const MODULE_FILTERS: Array<{ key: 'all' | ModuleSlug; bn: string; en: string }> = [
  { key: 'all', bn: 'সকল মডিউল', en: 'All Modules' },
  { key: 'gramverse', bn: 'গ্রামভার্স', en: 'GRAMVERSE' },
  { key: 'probashi-connect', bn: 'প্রবাসী কানেক্ট', en: 'Probashi Connect' },
  { key: 'porashona-360', bn: 'পড়াশোনা ৩৬০', en: 'PORASHONA 360' },
  { key: 'digital-doctor-khana', bn: 'ডিজিটাল ডাক্তার খানা', en: 'Digital Doctor Khana' },
];

const CATEGORY_FILTERS: Array<{ key: 'all' | UnifiedSearchCategory; bn: string; en: string }> = [
  { key: 'all', bn: 'সকল বিভাগ', en: 'All Categories' },
  { key: 'local_service', bn: 'স্থানীয় সেবা ও কৃষি', en: 'Local Services & Agri' },
  { key: 'community', bn: 'কমিউনিটি পোস্ট ও ইভেন্ট', en: 'Community & Events' },
  { key: 'expatriate', bn: 'প্রবাসী ও দূতাবাস', en: 'Expatriate & Embassies' },
  { key: 'learning', bn: 'শিক্ষা ও অধ্যায়', en: 'Learning Materials' },
  { key: 'doctor', bn: 'চিকিৎসক', en: 'Doctors' },
  { key: 'hospital_facility', bn: 'হাসপাতাল ও ক্লিনিক', en: 'Hospitals & Clinics' },
  { key: 'health_info', bn: 'স্বাস্থ্য শিক্ষা', en: 'Health Info' },
];

export function SearchPage() {
  const { language } = useLanguage();
  const isBn = language === 'bn';
  const [searchParams, setSearchParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [index, setIndex] = useState<UnifiedSearchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [moduleFilter, setModuleFilter] = useState<'all' | ModuleSlug>(
    (searchParams.get('module') as 'all' | ModuleSlug) || 'all',
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | UnifiedSearchCategory>(
    (searchParams.get('category') as 'all' | UnifiedSearchCategory) || 'all',
  );

  useEffect(() => {
    inputRef.current?.focus();
    let active = true;
    loadUnifiedSearchIndex().then((items) => {
      if (!active) return;
      setIndex(items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (moduleFilter !== 'all') next.set('module', moduleFilter);
    if (categoryFilter !== 'all') next.set('category', categoryFilter);
    setSearchParams(next, { replace: true });
  }, [query, moduleFilter, categoryFilter, setSearchParams]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return index.filter((item) => {
      if (moduleFilter !== 'all' && item.module !== moduleFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.titleBn.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.subtitleBn.toLowerCase().includes(q) ||
        item.subtitleEn.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    });
  }, [index, query, moduleFilter, categoryFilter]);

  const moduleLabel = (slug: ModuleSlug) => {
    const found = MODULE_FILTERS.find((m) => m.key === slug);
    return found ? (isBn ? found.bn : found.en) : slug;
  };

  const categoryLabel = (cat: UnifiedSearchCategory) => {
    const found = CATEGORY_FILTERS.find((c) => c.key === cat);
    return found ? (isBn ? found.bn : found.en) : cat;
  };

  const suggestedQueries = isBn
    ? ['ডাক্তার', 'হাসপাতাল', 'গণিত', 'সৌদি আরব', 'ইলেকট্রিশিয়ান', 'কৃষি']
    : ['Dhaka Hospital', 'Mathematics', 'UAE Embassy', 'Electrician', 'Pediatrics', 'Agriculture'];

  const resetFilters = () => {
    setQuery('');
    setModuleFilter('all');
    setCategoryFilter('all');
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-slate-50">
      {/* Search Hero */}
      <section className="bg-[#061428] py-12 text-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#06B6D4]">
            {isBn ? 'BANGLAVERSE সমন্বিত অনুসন্ধান' : 'BANGLAVERSE UNIFIED SEARCH'}
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {isBn
              ? 'একই জায়গা থেকে চারটি জাতীয় সেবা অনুসন্ধান করুন'
              : 'Search Across All Four National Digital Services'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            {isBn
              ? 'স্থানীয় সেবা, কমিউনিটি পোস্ট, প্রবাসী নির্দেশিকা, শিক্ষা উপকরণ, চিকিৎসক, হাসপাতাল ও স্বাস্থ্য তথ্য একসাথে খুঁজুন।'
              : 'Discover local services, community updates, expatriate resources, school lessons, doctors, hospitals, and verified health guidance in one place.'}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={isBn ? 'BANGLAVERSE জুড়ে খুঁজুন' : 'Search across BANGLAVERSE'}
                placeholder={
                  isBn
                    ? 'ডাক্তার, হাসপাতাল, অধ্যায়, দেশ, ইলেকট্রিশিয়ান বা কৃষি খুঁজুন...'
                    : 'Search doctors, hospitals, chapters, countries, electricians, agriculture...'
                }
                className="w-full rounded-lg border border-white/20 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#06B6D4] focus:outline-none"
              />
            </div>

            <div className="relative sm:w-56">
              <SlidersHorizontal
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'all' | UnifiedSearchCategory)
                }
                aria-label={isBn ? 'বিভাগ ফিল্টার' : 'Filter by category'}
                className="w-full rounded-lg border border-white/20 bg-white py-3 pl-9 pr-3 text-sm text-slate-900 focus:border-[#06B6D4] focus:outline-none"
              >
                {CATEGORY_FILTERS.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {isBn ? cat.bn : cat.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400">
              {isBn ? 'জনপ্রিয় অনুসন্ধান:' : 'Quick searches:'}
            </span>
            {suggestedQueries.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-slate-200 transition-colors hover:border-[#06B6D4] hover:text-white"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Module Tabs & Results */}
      <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by module">
            {MODULE_FILTERS.map((mod) => {
              const active = moduleFilter === mod.key;
              return (
                <button
                  key={mod.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setModuleFilter(mod.key)}
                  className={`whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#006A4E] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isBn ? mod.bn : mod.en}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
            <span>
              {loading
                ? isBn
                  ? 'তালিকা প্রস্তুত হচ্ছে...'
                  : 'Indexing...'
                : isBn
                ? `${results.length}টি ফলাফল`
                : `${results.length} result${results.length === 1 ? '' : 's'}`}
            </span>
            {(query || moduleFilter !== 'all' || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#006A4E] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isBn ? 'রিসেট' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            {isBn
              ? 'চারটি মডিউলের তথ্য অনুসন্ধান করা হচ্ছে...'
              : 'Searching across all four BANGLAVERSE modules...'}
          </div>
        ) : results.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center">
            <Search className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="mt-3 text-base font-bold text-slate-900">
              {isBn ? 'কোনো মিল খুঁজে পাওয়া যায়নি' : 'No matching records found'}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
              {isBn
                ? 'অন্য কোনো শব্দ দিয়ে চেষ্টা করুন অথবা মডিউল ও বিভাগ ফিল্টার পরিবর্তন করুন।'
                : 'Try broader keywords in Bengali or English, or switch your module and category filters.'}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-md bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
            >
              {isBn ? 'সকল ফলাফল দেখুন' : 'Clear search & filters'}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {results.slice(0, 60).map((item) => (
              <Link
                key={item.id}
                to={item.route}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-[#006A4E]">
                      {moduleLabel(item.module)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{categoryLabel(item.category)}</span>
                    {item.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700">
                          {isBn ? 'নমুনা তথ্য' : 'Sample Listing'}
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-2 text-base font-bold text-slate-900 group-hover:text-[#006A4E]">
                    {isBn ? item.titleBn : item.titleEn}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {isBn ? item.subtitleBn : item.subtitleEn}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="truncate pr-3">
                    {isBn ? item.metaBn : item.metaEn}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#006A4E]">
                    <span>{isBn ? 'খুলুন' : 'Open'}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
