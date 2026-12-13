import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Phone, Search } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  SAMPLE_AGRICULTURE_RESOURCES,
  SAMPLE_LOCAL_SERVICES,
} from '../../data/gramverseData';
import type { AgricultureResourceItem, AgricultureResourceType } from '../../types/ecosystem';
import { GramverseShell } from '../../components/GramverseShell';
import { DetailDrawer } from '../../components/DetailDrawer';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { fetchAgricultureResources } from '../../lib/ecosystemRepo';

type AgriTab = 'all' | AgricultureResourceType | 'services';

export function GramverseAgriculturePage() {
  const { language, pick } = useLanguage();
  const bn = language === 'bn';
  const [tab, setTab] = useState<AgriTab>('all');
  const [resources, setResources] = useState<AgricultureResourceItem[]>(SAMPLE_AGRICULTURE_RESOURCES);
  const [resourcesSource, setResourcesSource] = useState<'supabase' | 'sample'>('sample');
  useEffect(() => {
    let cancelled = false;
    void fetchAgricultureResources().then((result) => {
      if (cancelled) return;
      setResources(result.data);
      setResourcesSource(result.source);
    });
    return () => { cancelled = true; };
  }, []);
  const [query, setQuery] = useState('');
  const [activeResource, setActiveResource] = useState<AgricultureResourceItem | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const agriServices = useMemo(() => {
    const base = SAMPLE_LOCAL_SERVICES.filter(
      (s) => s.category === 'agriculture_service' || s.category === 'mechanic'
    );
    if (!normalizedQuery) return base;
    return base.filter((s) =>
      `${s.name.bn} ${s.name.en} ${s.description.bn} ${s.description.en} ${s.locationPath.bn} ${s.locationPath.en}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredResources = useMemo(() => {
    if (tab === 'services') return [];
    return resources.filter((r) => {
      if (tab !== 'all' && r.resourceType !== tab) return false;
      if (!normalizedQuery) return true;
      const hay = `${r.title.bn} ${r.title.en} ${r.summary.bn} ${r.summary.en} ${r.season?.bn ?? ''} ${r.season?.en ?? ''} ${r.locationLabel?.bn ?? ''} ${r.locationLabel?.en ?? ''}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [resources, tab, normalizedQuery]);

  const tabs: { key: AgriTab; label: string }[] = [
    { key: 'all', label: bn ? 'সব তথ্য' : 'All Resources' },
    { key: 'crop', label: bn ? 'ফসলের তথ্য' : 'Crop Information' },
    { key: 'guide', label: bn ? 'চাষাবাদ গাইড' : 'Farming Guides' },
    { key: 'services', label: bn ? 'কৃষি সেবা ডিরেক্টরি' : 'Agri Services' },
    { key: 'farmer_profile', label: bn ? 'কৃষক প্রোফাইল' : 'Farmer Profiles' },
    { key: 'news', label: bn ? 'কৃষি সংবাদ' : 'Agriculture News' },
  ];

  const typeLabel = (t: AgricultureResourceType) => {
    switch (t) {
      case 'crop':
        return bn ? 'ফসলের তথ্য' : 'Crop Info';
      case 'guide':
        return bn ? 'চাষাবাদ গাইড' : 'Farming Guide';
      case 'farmer_profile':
        return bn ? 'কৃষক প্রোফাইল' : 'Farmer Profile';
      case 'news':
        return bn ? 'কৃষি সংবাদ' : 'Agri News';
    }
  };

  return (
    <GramverseShell>
      <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-10 sm:px-6 lg:py-14">
        <SampleDataNotice source={resourcesSource} />
        <div>
          <p className="text-xs font-semibold text-[#006A4E]">
            {bn ? 'গ্রামভার্স কৃষি সহায়তা' : 'GRAMVERSE Agriculture Hub'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {bn ? 'কৃষি তথ্য, গাইড, সেবা ও কৃষক প্রোফাইল' : 'Crop Info, Farming Guides & Farmer Profiles'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            {bn
              ? 'মৌসুমি ফসল পরিচর্যা, চাষাবাদ চেকলিস্ট, স্থানীয় কৃষি যন্ত্রপাতি ও বীজ সেবা এবং সফল কৃষকদের অভিজ্ঞতা একত্রে জানুন।'
              : 'Browse seasonal crop overviews, practical farming guides, agricultural machinery/seed services, farmer profiles, and regional briefs.'}
          </p>
        </div>

        <SampleDataNotice
          tone="disclaimer"
          title={bn ? 'সতর্কবার্তা ও তথ্যের উৎস (Informational Only)' : 'Informational Source Notice'}
          body={
            bn
              ? 'এখানে প্রদর্শিত কৃষি তথ্য ও চাষাবাদ গাইড কেবল প্রাথমিক ও নমুনা শিক্ষামূলক নির্দেশনা হিসেবে দেওয়া হয়েছে—এটি কোনো অফিশিয়াল সরকারি কৃষি পরামর্শ নয়। সার, বীজ বা বালাইনাশক প্রয়োগের আগে সর্বদা স্থানীয় উপজেলা কৃষি কর্মকর্তার পরামর্শ নিন।'
              : 'All crop guides, farmer profiles, and news briefs shown here are clearly labeled sample informational content—not official agricultural prescriptions. Consult your local Upazila Agriculture Officer before applying fertilizers or pesticides.'
          }
        />

        {/* Search + Segmented Filter Tabs */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                bn
                  ? 'ধান, আম, আলু, মৎস্য, জৈব সার বা পোকা দমন লিখে খুঁজুন...'
                  : 'Search Boro rice, vegetables, mango bagging, IPM, soil testing, or pond care...'
              }
              className="min-h-[44px] w-full rounded-lg border border-slate-300 pl-10 pr-4 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5">
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === item.key
                    ? 'bg-white text-[#006A4E] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Agriculture Resources Grid */}
        {tab !== 'services' && (
          filteredResources.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
              {bn
                ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো কৃষি তথ্য পাওয়া যায়নি।'
                : 'No agriculture guides matched your current search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredResources.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#006A4E]">
                        {typeLabel(item.resourceType)}
                      </span>
                      {item.season && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{pick(item.season)}</span>
                        </>
                      )}
                      {item.locationLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{pick(item.locationLabel)}</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveResource(item)}
                      className="mt-2 block text-left"
                    >
                      <h2 className="font-display text-lg font-bold text-slate-900 transition-colors hover:text-[#006A4E]">
                        {pick(item.title)}
                      </h2>
                    </button>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pick(item.summary)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-500">{pick(item.sourceLabel)}</span>
                    <button
                      type="button"
                      onClick={() => setActiveResource(item)}
                      className="font-semibold text-[#006A4E] hover:underline whitespace-nowrap shrink-0"
                    >
                      {bn ? 'সম্পূর্ণ গাইড পড়ুন →' : 'Read Full Guide →'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )
        )}

        {/* Agricultural Services Directory Section */}
        {(tab === 'all' || tab === 'services') && (
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {bn ? 'কৃষি সেবা ও যন্ত্রপাতি ডিরেক্টরি' : 'Agricultural Service Directory'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  {bn
                    ? 'বীজ, পাওয়ার টিলার, মৎস্য খাদ্য ও সেচ পাম্প মেরামত সেবা (নমুনা রেকর্ড)'
                    : 'Seed hubs, power tillers, aqua feed desks, and irrigation pump workshops (Sample records)'}
                </p>
              </div>
              <Link
                to="/modules/gramverse/services?category=agriculture_service"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] hover:underline"
              >
                <span>{bn ? 'সব কৃষি সেবা দেখুন' : 'View in Local Services'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {agriServices.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {pick(srv.name)}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{pick(srv.description)}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {pick(srv.locationPath)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-num text-slate-800">
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {srv.contactPhone}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Full Agriculture Guide Drawer */}
      <DetailDrawer
        open={Boolean(activeResource)}
        onClose={() => setActiveResource(null)}
        kicker={activeResource ? typeLabel(activeResource.resourceType) : undefined}
        title={activeResource ? pick(activeResource.title) : ''}
        subtitle={
          activeResource
            ? [
                activeResource.season ? pick(activeResource.season) : null,
                activeResource.locationLabel ? pick(activeResource.locationLabel) : null,
              ]
                .filter(Boolean)
                .join(' · ')
            : undefined
        }
        footer={
          <p className="text-xs text-slate-600">
            {bn
              ? 'সতর্কতা: এটি প্রাথমিক শিক্ষামূলক গাইড। সার বা বালাইনাশক ব্যবহারের আগে উপজেলা কৃষি অফিসের সাথে যাচাই করুন।'
              : 'Disclaimer: Informational guide only. Consult your Upazila Agriculture Officer before applying inputs.'}
          </p>
        }
      >
        {activeResource && (
          <div className="space-y-5">
            <p className="text-sm font-medium leading-relaxed text-slate-800">
              {pick(activeResource.summary)}
            </p>
            {activeResource.details && (
              <p className="text-sm leading-relaxed text-slate-600">
                {pick(activeResource.details)}
              </p>
            )}
            {activeResource.tips && activeResource.tips.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#006A4E]">
                  {bn ? 'ব্যবহারিক করণীয় চেকলিস্ট' : 'Practical Action Checklist'}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {activeResource.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                      <span>{pick(tip)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-xs text-slate-500">{pick(activeResource.sourceLabel)}</p>
          </div>
        )}
      </DetailDrawer>
    </GramverseShell>
  );
}
