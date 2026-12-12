import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Calendar, ChevronRight, Info, Maximize2, Search, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell'; import { SampleDataNotice } from '../../components/SampleDataNotice';
import { DetailDrawer } from '../../components/DetailDrawer';
import { fetchHealthArticles } from '../../lib/doctorKhanaRepo';
import type { HealthArticleCategory, HealthArticleRecord } from '../../types/doctorKhana';

const ARTICLE_CATEGORIES: Array<{
  key: 'all' | HealthArticleCategory;
  bn: string;
  en: string;
}> = [
  { key: 'all', bn: 'সকল বিষয়', en: 'All Topics' },
  { key: 'general_wellness', bn: 'সাধারণ সুস্থতা', en: 'General Wellness' },
  { key: 'preventive_healthcare', bn: 'রোগ প্রতিরোধ', en: 'Preventive Healthcare' },
  { key: 'maternal_child', bn: 'মাতৃ ও শিশু স্বাস্থ্য', en: 'Maternal & Child Health' },
  { key: 'nutrition', bn: 'পুষ্টি', en: 'Nutrition' },
  { key: 'first_aid', bn: 'প্রাথমিক চিকিৎসা', en: 'First Aid' },
  { key: 'public_health', bn: 'জনস্বাস্থ্য সচেতনতা', en: 'Public Health Awareness' },
];

export function DoctorKhanaHealthInfoPage() {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const [articles, setArticles] = useState<HealthArticleRecord[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | HealthArticleCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');
  const [drawerArticle, setDrawerArticle] = useState<HealthArticleRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchHealthArticles().then((res) => {
      if (!active) return;
      setArticles(res.articles);
      if (res.articles.length > 0) setSelectedId(res.articles[0].id);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (activeCategory !== 'all' && a.category !== activeCategory) return false;
      if (!q) return true;
      return (
        a.title_en.toLowerCase().includes(q) ||
        a.title_bn.toLowerCase().includes(q) ||
        a.summary_en.toLowerCase().includes(q) ||
        a.summary_bn.toLowerCase().includes(q) ||
        a.source_organization.toLowerCase().includes(q)
      );
    });
  }, [articles, activeCategory, query]);

  const selectedArticle = useMemo(
    () => filtered.find((a) => a.id === selectedId) || filtered[0] || null,
    [filtered, selectedId],
  );

  const categoryLabel = (cat: HealthArticleCategory) => {
    const found = ARTICLE_CATEGORIES.find((c) => c.key === cat);
    return found ? (isBn ? found.bn : found.en) : cat;
  };

  return (
    <DoctorKhanaShell> <SampleDataNotice source="sample" />
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#006A4E]">
            {isBn ? 'জনস্বাস্থ্য ও স্বাস্থ্য শিক্ষা লাইব্রেরি' : 'HEALTH INFORMATION LIBRARY'}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {isBn
              ? 'নির্ভরযোগ্য উৎসভিত্তিক সাধারণ স্বাস্থ্য তথ্য'
              : 'Source-Attributed Public Health & Wellness Information'}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            {isBn
              ? 'সাধারণ সুস্থতা, রোগ প্রতিরোধ, মাতৃ ও শিশু স্বাস্থ্য, পুষ্টি, প্রাথমিক চিকিৎসা এবং জনস্বাস্থ্য সচেতনতা বিষয়ক শিক্ষামূলক নিবন্ধ — প্রতিটি নিবন্ধে উৎস ও পর্যালোচনার তারিখ স্পষ্টভাবে উল্লেখ রয়েছে।'
              : 'Educational guides covering general wellness, preventive care, maternal and child health, nutrition, first aid, and public health awareness — every article displays its source organization and review date.'}
          </p>

          {/* Medical Boundary Banner */}
          <div className="mt-5 flex items-start gap-3 rounded-lg border border-slate-300 bg-white p-4 text-xs leading-relaxed text-slate-700">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
            <div>
              <strong className="text-slate-900">
                {isBn
                  ? 'সাধারণ স্বাস্থ্য শিক্ষা — চিকিৎসকের পরামর্শের বিকল্প নয়:'
                  : 'General Health Education — Not Diagnosis or Prescription:'}
              </strong>{' '}
              {isBn
                ? 'এই বিভাগের নিবন্ধগুলো কেবল সচেতনতা ও শিক্ষামূলক তথ্যের জন্য। ডিজিটাল ডাক্তার খানা কোনো রোগ নির্ণয় করে না বা ওষুধ প্রেসক্রাইব করে না। যেকোনো শারীরিক সমস্যায় নিবন্ধিত চিকিৎসকের পরামর্শ নিন।'
                : 'Articles in this library are for general public health education only. Digital Doctor Khana does not diagnose conditions or prescribe medicines. Always consult a qualified physician for personal medical advice.'}
            </div>
          </div>

          {/* Category Filter Strip + Search */}
          <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {ARTICLE_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className={`whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeCategory === cat.key
                      ? 'border-[#006A4E] bg-[#006A4E] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isBn ? cat.bn : cat.en}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isBn ? 'বিষয় বা উৎস খুঁজুন...' : 'Search topics or sources...'}
                className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-[#006A4E] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            {isBn ? 'স্বাস্থ্য তথ্য লোড হচ্ছে...' : 'Loading health articles...'}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            {isBn
              ? 'এই বিভাগে কোনো নিবন্ধ পাওয়া যায়নি।'
              : 'No health articles found for your filter.'}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Article List */}
            <div className="space-y-3 lg:col-span-5">
              {filtered.map((article) => {
                const isActive = selectedArticle?.id === article.id;
                return (
                  <article
                    key={article.id}
                    onClick={() => setSelectedId(article.id)}
                    className={`w-full cursor-pointer rounded-lg border bg-white p-4 text-left transition-colors ${
                      isActive
                        ? 'border-[#006A4E] ring-1 ring-[#006A4E]/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#006A4E]">
                        {categoryLabel(article.category)}
                      </span>
                      <span className="text-slate-500 tabular-nums">{article.reviewed_date}</span>
                    </div>
                    <h2 className="mt-1.5 text-sm font-bold text-slate-900">
                      {isBn ? article.title_bn : article.title_en}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {isBn ? article.summary_bn : article.summary_en}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <p className="text-[11px] font-medium text-slate-500">
                        {isBn ? 'উৎস:' : 'Source:'} {article.source_organization}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(article.id);
                          setDrawerArticle(article);
                        }}
                        className="inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#006A4E] transition-colors hover:border-[#006A4E] hover:bg-[#006A4E]/5"
                      >
                        <span>{isBn ? 'সম্পূর্ণ নিবন্ধ পড়ুন' : 'Read Full Article'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Article Reader */}
            <article className="lg:col-span-7">
              {selectedArticle && (
                <div className="sticky top-32 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#006A4E]">
                        {categoryLabel(selectedArticle.category)}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3.5 w-3.5" />
                        {isBn ? 'হালনাগাদ ও পর্যালোচনা:' : 'Last reviewed:'}{' '}
                        {selectedArticle.reviewed_date}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrawerArticle(selectedArticle)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#006A4E] hover:text-[#006A4E]"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isBn ? 'ফোকাস রিডার' : 'Focus Reader'}</span>
                    </button>
                  </div>

                  <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
                    {isBn ? selectedArticle.title_bn : selectedArticle.title_en}
                  </h2>

                  <p className="mt-3 text-sm font-medium leading-relaxed text-slate-700">
                    {isBn ? selectedArticle.summary_bn : selectedArticle.summary_en}
                  </p>

                  <div className="mt-5 space-y-4 border-t border-slate-100 pt-5 text-sm leading-relaxed text-slate-700">
                    {(isBn ? selectedArticle.body_bn : selectedArticle.body_en)
                      .split('\n')
                      .filter(Boolean)
                      .map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                  </div>

                  {/* Source Attribution Box */}
                  <div className="mt-6 rounded-md border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                    <div className="flex items-start gap-2.5">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                      <div>
                        <p className="font-semibold text-slate-900">
                          {isBn ? 'উৎস ও তথ্যসূত্র' : 'Source Attribution'}
                        </p>
                        <p className="mt-1">
                          <strong>{selectedArticle.source_organization}</strong>
                        </p>
                        <p className="mt-0.5 text-slate-600">
                          {selectedArticle.source_reference_note}
                        </p>
                        <p className="mt-1 text-slate-500 tabular-nums">
                          {isBn ? 'তথ্য হালনাগাদ তারিখ:' : 'Updated / Reviewed Date:'}{' '}
                          {selectedArticle.reviewed_date}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-2 text-[11px] text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {isBn
                        ? 'এই তথ্য কোনো ব্যক্তিগত রোগ নির্ণয় বা চিকিৎসা নির্দেশনা নয়। প্রয়োজনে যোগ্য চিকিৎসকের সাথে পরামর্শ করুন।'
                        : 'This content is general public health guidance and does not replace professional clinical evaluation or emergency care.'}
                    </span>
                  </div>
                </div>
              )}
            </article>
          </div>
        )}
      </section>
      <DetailDrawer
        open={Boolean(drawerArticle)}
        onClose={() => setDrawerArticle(null)}
        kicker={
          drawerArticle
            ? `${categoryLabel(drawerArticle.category)} · ${
                isBn ? 'পর্যালোচনা:' : 'Reviewed:'
              } ${drawerArticle.reviewed_date}`
            : undefined
        }
        title={
          drawerArticle
            ? isBn
              ? drawerArticle.title_bn
              : drawerArticle.title_en
            : ''
        }
        subtitle={
          drawerArticle
            ? isBn
              ? drawerArticle.title_en
              : drawerArticle.title_bn
            : undefined
        }
      >
        {drawerArticle && (
          <div className="space-y-5">
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm font-medium leading-relaxed text-slate-800">
              {isBn ? drawerArticle.summary_bn : drawerArticle.summary_en}
            </p>

            <div className="space-y-4 text-sm leading-relaxed text-slate-700">
              {(isBn ? drawerArticle.body_bn : drawerArticle.body_en)
                .split('\n')
                .filter(Boolean)
                .map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
            </div>

            {/* Source Attribution */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">
                    {isBn ? 'উৎস ও তথ্যসূত্র' : 'Source Attribution'}
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {drawerArticle.source_organization}
                  </p>
                  <p className="mt-0.5 text-slate-600">{drawerArticle.source_reference_note}</p>
                  <p className="mt-1 text-slate-500 tabular-nums">
                    {isBn ? 'তথ্য হালনাগাদ তারিখ:' : 'Reviewed Date:'} {drawerArticle.reviewed_date}
                  </p>
                </div>
              </div>
            </div>

            {/* Responsible Non-Diagnostic Disclaimer */}
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isBn
                  ? 'কেবল শিক্ষামূলক তথ্য — রোগ নির্ণয় বা প্রেসক্রিপশন নয়'
                  : 'Educational Information Only — Not Medical Diagnosis or Prescription'}
              </p>
              <p className="mt-1">
                {isBn
                  ? 'ব্যক্তিগত স্বাস্থ্য সমস্যা বা ওষুধের জন্য সর্বদা নিবন্ধিত চিকিৎসকের পরামর্শ নিন। জরুরি অবস্থায় ৯৯৯ বা ১৬২৬৩-এ কল করুন।'
                  : 'Always consult a registered physician for personal medical evaluation or medication. In an emergency, call 999 or 16263.'}
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </DoctorKhanaShell>
  );
}
