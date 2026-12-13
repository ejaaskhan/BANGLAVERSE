import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Building2, CheckCircle2, Flag, Search } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { TOP_8_COUNTRIES } from '../../data/probashiData';
import {
  fetchCountries,
  fetchEmbassyDirectory,
  fetchSavedServices,
  toggleSavedService,
} from '../../lib/ecosystemRepo';
import type { CountryInfo, EmbassyItem } from '../../types/ecosystem';
import { ProbashiShell } from '../../components/ProbashiShell';
import { DetailDrawer } from '../../components/DetailDrawer';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { ReportContentModal } from '../../components/ReportContentModal';

export function ProbashiCountriesPage() {
  const { language, pick } = useLanguage();
  const { user } = useAuth();
  const bn = language === 'bn';

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'all' | 'Middle East' | 'Europe' | 'North America' | 'Southeast Asia'>('all');
  const [countries, setCountries] = useState<CountryInfo[]>(TOP_8_COUNTRIES);
  const [countriesSource, setCountriesSource] = useState<'supabase' | 'sample'>('sample');
  const [embassies, setEmbassies] = useState<EmbassyItem[]>([]);
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
  const [activeEmbassy, setActiveEmbassy] = useState<EmbassyItem | null>(null);
  const [reportEmbassy, setReportEmbassy] = useState<EmbassyItem | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    void Promise.all([fetchCountries(), fetchEmbassyDirectory(), fetchSavedServices(user?.id ?? null)]).then(
      ([countriesRes, embRes, savedRes]) => {
        setCountries(countriesRes.data);
        setCountriesSource(countriesRes.source);
        setEmbassies(embRes.data);
        setSavedKeys(new Set(savedRes.data.map((s) => `${s.item_type}:${s.item_id}`)));
      }
    );
  }, [user?.id]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (regionFilter !== 'all' && c.region.en !== regionFilter) return false;
      if (!q) return true;
      return `${c.name.bn} ${c.name.en} ${c.region.bn} ${c.region.en} ${c.overview.bn} ${c.overview.en}`
        .toLowerCase()
        .includes(q);
    });
  }, [countries, query, regionFilter]);

  const filteredEmbassies = useMemo(() => {
    const allowedCodes = new Set(filteredCountries.map((c) => c.code));
    return embassies.filter((e) => allowedCodes.has(e.countryCode));
  }, [embassies, filteredCountries]);

  const handleToggleCountrySave = async (c: CountryInfo) => {
    const res = await toggleSavedService(user?.id ?? null, {
      item_type: 'country',
      item_id: c.code,
      item_title_bn: c.name.bn,
      item_title_en: c.name.en,
      item_route: `/modules/probashi-connect/country/${c.code}`,
    });
    const key = `country:${c.code}`;
    setSavedKeys((prev) => {
      const next = new Set(prev);
      if (res.saved) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const handleToggleEmbassySave = async (e: EmbassyItem) => {
    const res = await toggleSavedService(user?.id ?? null, {
      item_type: 'embassy',
      item_id: e.id,
      item_title_bn: e.missionName.bn,
      item_title_en: e.missionName.en,
      item_route: `/modules/probashi-connect/country/${e.countryCode}`,
    });
    const key = `embassy:${e.id}`;
    setSavedKeys((prev) => {
      const next = new Set(prev);
      if (res.saved) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const regions: { key: typeof regionFilter; label: string }[] = [
    { key: 'all', label: bn ? `সব অঞ্চল (${countries.length.toLocaleString('bn-BD')})` : `All Regions (${countries.length})` },
    { key: 'Middle East', label: bn ? 'মধ্যপ্রাচ্য' : 'Middle East' },
    { key: 'Europe', label: bn ? 'ইউরোপ' : 'Europe' },
    { key: 'Southeast Asia', label: bn ? 'দক্ষিণ-পূর্ব এশিয়া' : 'Southeast Asia' },
    { key: 'North America', label: bn ? 'উত্তর আমেরিকা' : 'North America' },
  ];

  return (
    <ProbashiShell>
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        <div>
          <p className="text-xs font-semibold text-[#006A4E]">
            {bn ? `সব দেশ (${countries.length.toLocaleString('bn-BD')}টি)` : `All Countries (${countries.length})`}ব্য ও মিশন ডিরেক্টরি' : 'Top 8 Hubs & Mission Directory'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {bn ? 'দেশভিত্তিক তথ্য ও দূতাবাস ডিরেক্টরি' : 'Country Directory & Embassy Information'}
          </h1>
        </div>

        <SampleDataNotice
          tone="disclaimer"
          title={bn ? 'সরকারি ওয়েবসাইট নয় · তথ্য প্রিভিউ' : 'Non-Affiliated Informational Reference'}
          body={
            bn
              ? 'নিচের দূতাবাস ও কনস্যুলেট তালিকাগুলো কেবল প্রাথমিক তথ্য প্রিভিউ হিসেবে যুক্ত করা হয়েছে। কোনো ভুয়া সরকারি লিংক বা অযাচাইকৃত ফোন নম্বর এখানে রাখা হয়নি—অফিশিয়াল ঠিকানা ও অ্যাপয়েন্টমেন্টের জন্য সংশ্লিষ্ট মিশনের সরকারি পোর্টাল দেখুন।'
              : 'Embassy and consulate listings below are informational previews with no fabricated official URLs. Always confirm appointment booking and official addresses directly via Bangladesh Ministry of Foreign Affairs resources.'
          }
        />

        {/* Search & Region Filter */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={bn ? 'দেশের নাম বা অঞ্চল খুঁজুন...' : 'Search country or region...'}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:border-[#006A4E] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {regions.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRegionFilter(r.key)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  regionFilter === r.key
                    ? 'bg-[#061428] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Countries Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {filteredCountries.map((c) => {
            const isSaved = savedKeys.has(`country:${c.code}`);
            return (
              <article
                key={c.code}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-semibold text-[#006A4E]">
                      {c.iso} · {c.currencyCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleToggleCountrySave(c)}
                      aria-label={isSaved ? 'Remove favorite' : 'Save country'}
                      className={`rounded-lg p-1.5 ${
                        isSaved ? 'bg-emerald-50 text-[#006A4E]' : 'text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <h2 className="font-display mt-2 text-lg font-bold text-slate-900">
                    {pick(c.name)}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {pick(c.overview)}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <Link
                    to={`/modules/probashi-connect/country/${c.code}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] hover:underline"
                  >
                    <span>{bn ? 'পূর্ণাঙ্গ গাইড দেখুন' : 'Open country guide'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Embassy & Consulate Directory */}
        <section className="border-t border-slate-200 pt-10">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-[#061428]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {bn ? 'দূতাবাস ও কনস্যুলেট ডিরেক্টরি' : 'Embassy & Consulate Directory'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredEmbassies.map((emb) => {
              const isSaved = savedKeys.has(`embassy:${emb.id}`);
              return (
                <article
                  key={emb.id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {pick(emb.city)} · {emb.countryCode.toUpperCase()}
                      </p>
                      <h3 className="font-display mt-1 text-base font-bold text-slate-900">
                        {pick(emb.missionName)}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleToggleEmbassySave(emb)}
                      aria-label={isSaved ? 'Remove favorite' : 'Save mission'}
                      className={`rounded-lg p-1.5 ${
                        isSaved ? 'bg-emerald-50 text-[#006A4E]' : 'text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pick(emb.addressGuidance)}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {bn ? 'সম্ভাব্য সময়সূচি: ' : 'Hours: '}
                    {pick(emb.serviceHours)}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">{pick(emb.helplineNote)}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveEmbassy(emb)}
                        className="text-xs font-semibold text-[#006A4E] hover:underline"
                      >
                        {bn ? 'বিস্তারিত দেখুন' : 'Inspect Mission'}
                      </button>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <Link
                        to={`/modules/probashi-connect/country/${emb.countryCode}`}
                        className="text-xs font-medium text-slate-600 hover:text-[#061428]"
                      >
                        {bn ? 'দেশের গাইড' : 'Country Guide'}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReportEmbassy(emb)}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-[#F42A41]"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{bn ? 'সংশোধন প্রস্তাব' : 'Report update'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <DetailDrawer
        open={Boolean(activeEmbassy)}
        onClose={() => setActiveEmbassy(null)}
        kicker={bn ? 'দূতাবাস ও কনস্যুলেট প্রিভিউ' : 'Embassy & Consulate Preview'}
        title={activeEmbassy ? pick(activeEmbassy.missionName) : ''}
        subtitle={
          activeEmbassy
            ? `${pick(activeEmbassy.city)} · ${activeEmbassy.countryCode.toUpperCase()}`
            : undefined
        }
        footer={
          activeEmbassy && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {bn ? 'স্বাধীন তথ্য প্রিভিউ · সরকারি পোর্টাল নয়' : 'Independent preview · Not an official portal'}
              </span>
              <Link
                to={`/modules/probashi-connect/country/${activeEmbassy.countryCode}`}
                onClick={() => setActiveEmbassy(null)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00503B]"
              >
                <span>{bn ? 'পূর্ণাঙ্গ দেশের গাইড' : 'Full Country Guide'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )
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

      <ReportContentModal
        open={Boolean(reportEmbassy)}
        onClose={() => setReportEmbassy(null)}
        targetType="embassy_directory"
        targetId={reportEmbassy?.id ?? ''}
        targetTitle={reportEmbassy ? pick(reportEmbassy.missionName) : ''}
      />
    </ProbashiShell>
  );
}
