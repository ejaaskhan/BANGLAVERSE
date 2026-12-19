import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Globe2,
  GraduationCap,
  HeartPulse,
  Search,
  Sprout,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { DEMO_STATISTICS, FAQ_ITEMS, LATEST_UPDATES, MODULES } from '../data/modules';
import type { ModuleSlug } from '../types/database';
import { DigitalGlobe } from '../components/DigitalGlobe'; import { supabase } from '../lib/supabase';
import { fetchAnnouncements } from '../lib/ecosystemRepo'; import { InteractiveDistrictMap } from '../components/InteractiveDistrictMap';

const MODULE_ICONS: Record<ModuleSlug, React.ComponentType<{ className?: string }>> = {
  gramverse: Sprout,
  'probashi-connect': Globe2,
  'porashona-360': GraduationCap,
  'digital-doctor-khana': HeartPulse,
};

interface SearchResultItem {
  id: string;
  group: 'modules' | 'updates' | 'faq';
  title: string;
  subtitle: string;
  action: () => void;
}

export function HomePage() {
  const [updates, setUpdates] = useState(LATEST_UPDATES);
  useEffect(() => { let cancelled = false; fetchAnnouncements().then((res) => { if (cancelled || res.source !== 'supabase' || res.data.length === 0) return; setUpdates(res.data.map((a) => { const d = new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); return { id: a.id, category: a.moduleKey === 'platform' ? 'platform' as const : 'modules' as const, date: { bn: d, en: d }, isDemo: false, title: a.title, summary: a.body, relatedModule: a.moduleKey === 'gramverse' ? 'gramverse' as const : a.moduleKey === 'probashi-connect' ? 'probashi-connect' as const : undefined }; })); }); return () => { cancelled = true; }; }, []);
  const { language, t, pick } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const [updateFilter, setUpdateFilter] = useState<'all' | 'platform' | 'modules' | 'community'>(
    'all'
  );
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0]?.id ?? '');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('general');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false); const [contactSubmitting, setContactSubmitting] = useState(false);

  // Smooth scroll when landing with a hash (e.g., /#services)
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        window.setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    }
  }, [location.hash]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: SearchResultItem[] = [];

    for (const mod of MODULES) {
      const searchable = [
        mod.name.bn,
        mod.name.en,
        mod.subtitle.bn,
        mod.subtitle.en,
        mod.shortDescription.bn,
        mod.shortDescription.en,
      ]
        .join(' ')
        .toLowerCase();

      if (searchable.includes(q)) {
        results.push({
          id: `mod-${mod.slug}`,
          group: 'modules',
          title: pick(mod.name),
          subtitle: pick(mod.subtitle),
          action: () => {
            setSearchFocused(false);
            setSearchQuery('');
            navigate(`/modules/${mod.slug}`);
          },
        });
      }
    }

    for (const upd of LATEST_UPDATES) {
      const searchable = [upd.title.bn, upd.title.en, upd.summary.bn, upd.summary.en]
        .join(' ')
        .toLowerCase();
      if (searchable.includes(q)) {
        results.push({
          id: `upd-${upd.id}`,
          group: 'updates',
          title: pick(upd.title),
          subtitle: pick(upd.date),
          action: () => {
            setSearchFocused(false);
            setUpdateFilter('all');
            document.getElementById('updates')?.scrollIntoView({ behavior: 'smooth' });
          },
        });
      }
    }

    for (const faq of FAQ_ITEMS) {
      const searchable = [faq.question.bn, faq.question.en, faq.answer.bn, faq.answer.en]
        .join(' ')
        .toLowerCase();
      if (searchable.includes(q)) {
        results.push({
          id: `faq-${faq.id}`,
          group: 'faq',
          title: pick(faq.question),
          subtitle: t.hero.searchGroupFaq,
          action: () => {
            setSearchFocused(false);
            setOpenFaqId(faq.id);
            document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
          },
        });
      }
    }

    return results.slice(0, 7);
  }, [searchQuery, navigate, pick, t.hero.searchGroupFaq]);

  const filteredUpdates = useMemo(() => {
    if (updateFilter === 'all') return updates;
    return updates.filter((item) => item.category === updateFilter);
  }, [updateFilter, updates]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchFocused(false);
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search');
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);

    if (contactName.trim().length < 2) {
      setContactError(t.contact.validationName);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail.trim())) {
      setContactError(t.contact.validationEmail);
      return;
    }
    if (contactMessage.trim().length < 10) {
      setContactError(t.contact.validationMessage);
      return;
    }

    if (!supabase) { setContactError(pick({ bn: 'বার্তা পাঠানো যাচ্ছে না, Supabase কনফিগার করা নেই।', en: 'Cannot send message: Supabase is not configured.' })); return; } setContactSubmitting(true); const { error } = await supabase.from('contact_messages').insert({ kind: 'contact', name: contactName.trim(), email: contactEmail.trim(), subject: contactTopic, message: contactMessage.trim() }); setContactSubmitting(false); if (error) { setContactError(pick({ bn: 'বার্তা সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।', en: 'Your message could not be saved. Please try again.' })); return; } setContactSubmitted(true);
  };

  const scrollToServices = () => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      {/* =====================================================================
          HERO SECTION — Deep Navy Arrival Canvas
         ===================================================================== */}
      <section className="relative overflow-hidden bg-[#061428] text-white">
        {/* Subtle structural atmosphere lines */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 75% 32%, rgba(6,182,212,0.22), transparent 46%), radial-gradient(circle at 18% 78%, rgba(0,106,78,0.28), transparent 42%)',
          }}
        />

        <div className="relative mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Left: Copy, Search & CTAs */}
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#67E8F9]">{t.hero.kicker}</p>

              <h1
                className="font-display text-balance mt-4 font-extrabold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)', lineHeight: 1.12 }}
              >
                {t.hero.headline}
              </h1>

              <p className="mt-3 text-sm font-medium text-slate-300">
                {language === 'bn' ? t.brand.taglineEn : t.brand.taglineBn}
              </p>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {t.hero.subheadline}
              </p>

              {/* Live Ecosystem Search Bar */}
              <div ref={searchBoxRef} className="relative mt-8 max-w-xl">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center rounded-xl border border-white/15 bg-white/10 p-1.5 backdrop-blur-md transition-colors focus-within:border-[#06B6D4] focus-within:bg-white/15"
                >
                  <Search
                    className="ml-3 h-4 w-4 shrink-0 text-slate-300"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder={t.hero.searchPlaceholder}
                    aria-label={t.hero.searchPlaceholder}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-slate-300 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-lg bg-[#006A4E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] whitespace-nowrap shrink-0"
                  >
                    {t.hero.searchButton}
                  </button>
                </form>

                {/* Interactive Search Results Dropdown */}
                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl">
                    {searchResults.length > 0 ? (
                      <ul className="divide-y divide-slate-100">
                        {searchResults.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={item.action}
                              className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {item.title}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-slate-500">
                                  {item.group === 'modules'
                                    ? t.hero.searchGroupModules
                                    : item.group === 'updates'
                                    ? t.hero.searchGroupUpdates
                                    : t.hero.searchGroupFaq}{' '}
                                  · {item.subtitle}
                                </p>
                              </div>
                              <ArrowRight
                                className="h-4 w-4 shrink-0 text-[#006A4E]"
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-4 py-3 text-xs text-slate-500">{t.hero.searchNoResults}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                      }}
                      className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-3 text-left text-xs font-semibold text-[#006A4E] transition-colors hover:bg-[#006A4E]/10"
                    >
                      <span>
                        {language === 'bn'
                          ? `সকল ৪টি মডিউলে "${searchQuery.trim()}" খুঁজুন (সমন্বিত অনুসন্ধান)`
                          : `Search "${searchQuery.trim()}" across all 4 modules (Unified Search)`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* Hero Primary & Secondary Actions */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={scrollToServices}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] whitespace-nowrap shrink-0"
                >
                  <span>{t.hero.exploreCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <Link
                  to="/register"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/25 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white/45 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
                >
                  {t.hero.joinCta}
                </Link>
              </div>
            </div>

            {/* Hero Right: Bangladesh-Inspired Digital Globe Visual */}
            <div className="flex flex-col items-center justify-center lg:col-span-5">
              <DigitalGlobe />
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
                <span>{t.hero.globeCaption}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[#67E8F9]">{t.hero.globeCoords}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FOUR MAIN SERVICE MODULES — Crisp Light Editorial Grid
         ===================================================================== */}
      <InteractiveDistrictMap /> <section id="services" className="scroll-mt-20 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#006A4E]">{t.services.sectionEyebrow}</p>
            <h2 className="font-display text-balance mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {t.services.sectionTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {t.services.sectionSubtitle}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {MODULES.map((mod) => {
              const Icon = MODULE_ICONS[mod.slug];
              const isBroken = failedImages[mod.slug];

              return (
                <article
                  key={mod.slug}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
                >
                  {/* 4:3 Editorial Module Visual with Resilient Fallback */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {!isBroken ? (
                      <img
                        src={mod.imagePath}
                        alt={pick(mod.imageAlt)}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [mod.slug]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#061428] to-[#006A4E] p-6 text-white">
                        <Icon className="h-10 w-10 text-[#67E8F9]" aria-hidden="true" />
                        <span className="font-display mt-3 text-lg font-bold">
                          {pick(mod.name)}
                        </span>
                      </div>
                    )}
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#061428]/55 to-transparent"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500">
                          <span className="font-mono-num font-semibold text-[#006A4E]">
                            {mod.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          {mod.slug === 'gramverse' ||
                          mod.slug === 'probashi-connect' ||
                          mod.slug === 'porashona-360' ||
                          mod.slug === 'digital-doctor-khana' ? (
                            <span className="font-semibold text-[#006A4E]">
                              {pick({ bn: 'সক্রিয় মডিউল', en: 'Active Module' })}
                            </span>
                          ) : (
                            <span>{t.services.foundationNote}</span>
                          )}
                        </div>
                        <Icon className="h-5 w-5 shrink-0 text-[#006A4E]" aria-hidden="true" />
                      </div>

                      <h3 className="font-display mt-3 text-2xl font-bold tracking-tight text-slate-900">
                        {pick(mod.name)}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {pick(mod.subtitle)}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {pick(mod.shortDescription)}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                      <Link
                        to={`/modules/${mod.slug}`}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#061428] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#006A4E] whitespace-nowrap shrink-0"
                      >
                        <span>{t.services.exploreButton}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <span className="font-mono-num text-xs text-slate-400">
                        /modules/{mod.slug}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          ABOUT BANGLAVERSE + DEMO STATISTICS
         ===================================================================== */}
      <section id="about" className="scroll-mt-20 border-y border-slate-200/80 bg-slate-50 py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Editorial Narrative */}
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-[#006A4E]">{t.about.sectionEyebrow}</p>
              <h2 className="font-display text-balance mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {t.about.sectionTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-700">
                {t.about.leadParagraph}
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {t.about.bodyParagraph}
              </p>
            </div>

            {/* Guiding Principles (clean hairline list, no nested cards) */}
            <div className="lg:col-span-6">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                {t.about.pillarsHeading}
              </h3>
              <dl className="mt-4 divide-y divide-slate-200 border-t border-b border-slate-200">
                {t.about.pillars.map((pillar, idx) => (
                  <div key={idx} className="py-5">
                    <dt className="font-display text-base font-semibold text-slate-900">
                      {pillar.title}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pillar.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Statistics Strip (Explicitly Labeled Demo / Benchmark Data) */}
          <div className="mt-16 border-t border-slate-200 pt-14">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-semibold text-[#006A4E]">{t.stats.sectionEyebrow}</p>
                <h3 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {t.stats.sectionTitle}
                </h3>
              </div>
              <p className="max-w-xl text-xs leading-relaxed text-slate-600">
                <strong className="font-semibold text-[#F42A41]">{t.stats.demoNoticeTitle}:</strong>{' '}
                {t.stats.demoNoticeBody}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DEMO_STATISTICS.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <p className="font-mono-num text-3xl font-bold tracking-tight text-[#061428] sm:text-4xl">
                    {pick(stat.value)}
                  </p>
                  <p className="font-display mt-2 text-sm font-semibold text-slate-900">
                    {pick(stat.label)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{pick(stat.context)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          OUR DIGITAL ECOSYSTEM
         ===================================================================== */}
      <section id="ecosystem" className="scroll-mt-20 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#006A4E]">{t.ecosystem.sectionEyebrow}</p>
            <h2 className="font-display text-balance mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {t.ecosystem.sectionTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {t.ecosystem.sectionSubtitle}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Core Hub Anchor Panel */}
            <div className="flex flex-col justify-between rounded-2xl bg-[#061428] p-8 text-white lg:col-span-5">
              <div>
                <p className="font-mono-num text-xs text-[#67E8F9]">BANGLAVERSE CORE</p>
                <h3 className="font-display mt-3 text-2xl font-bold text-white">
                  {t.ecosystem.coreHubTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {t.ecosystem.coreHubDesc}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-6">
                {MODULES.map((mod) => (
                  <Link
                    key={mod.slug}
                    to={`/modules/${mod.slug}`}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-medium text-slate-100 transition-colors hover:border-[#06B6D4] hover:bg-white/10"
                  >
                    {pick(mod.name)}
                  </Link>
                ))}
              </div>
            </div>

            {/* Shared Foundation Layers */}
            <div className="flex flex-col justify-between divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6 sm:px-8 lg:col-span-7">
              {t.ecosystem.sharedLayers.map((layer) => (
                <div key={layer.index} className="flex gap-5 py-6">
                  <span className="font-mono-num pt-0.5 text-sm font-semibold text-[#006A4E]">
                    {layer.index}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {layer.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {layer.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          WHY BANGLAVERSE
         ===================================================================== */}
      <section className="border-y border-slate-200/80 bg-slate-50 py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#006A4E]">{t.why.sectionEyebrow}</p>
            <h2 className="font-display text-balance mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {t.why.sectionTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {t.why.sectionSubtitle}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {t.why.reasons.map((item) => (
              <div
                key={item.index}
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7"
              >
                <span className="font-mono-num text-sm font-semibold text-[#F42A41]">
                  {item.index}
                </span>
                <h3 className="font-display mt-3 text-xl font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          LATEST UPDATES — Filterable Editorial Feed (Demo Labeled)
         ===================================================================== */}
      <section id="updates" className="scroll-mt-20 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-[#006A4E]">{t.updates.sectionEyebrow}</p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {t.updates.sectionTitle}
              </h2>
            </div>

            {/* Interactive Category Filter Control */}
            <div
              role="group"
              aria-label="Filter updates"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(['all', 'platform', 'modules', 'community'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setUpdateFilter(cat)}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    updateFilter === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.updates.filters[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 divide-y divide-slate-200 border-t border-b border-slate-200">
            {filteredUpdates.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 py-6 md:flex-row md:items-center"
              >
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#006A4E]">
                      {t.updates.filters[item.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pick(item.date)}</span>
                    {item.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t.updates.demoLabel}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                    {pick(item.title)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {pick(item.summary)}
                  </p>
                </div>

                {item.relatedModule && (
                  <Link
                    to={`/modules/${item.relatedModule}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#006A4E] transition-colors hover:text-[#00503B] whitespace-nowrap shrink-0"
                  >
                    <span>{t.updates.readModule}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          FAQ — Accessible Bilingual Accordion
         ===================================================================== */}
      <section id="faq" className="scroll-mt-20 border-y border-slate-200/80 bg-slate-50 py-20 lg:py-24">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold text-[#006A4E]">{t.faq.sectionEyebrow}</p>
            <h2 className="font-display text-balance mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {t.faq.sectionTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
              {t.faq.sectionSubtitle}
            </p>
          </div>

          <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {FAQ_ITEMS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="px-6 py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-base font-semibold text-slate-900">
                      {pick(faq.question)}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#006A4E]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 pr-8 text-sm leading-relaxed text-slate-600">
                      {pick(faq.answer)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CONTACT SECTION — Validated Interactive Form
         ===================================================================== */}
      <section id="contact" className="scroll-mt-20 bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold text-[#006A4E]">{t.contact.sectionEyebrow}</p>
              <h2 className="font-display text-balance mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {t.contact.sectionTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {t.contact.sectionSubtitle}
              </p>
              <p className="mt-6 text-xs leading-relaxed text-slate-500">
                {pick({ bn: 'আপনার বার্তা সংরক্ষণ করা হবে এবং টিম দেখতে পারবে।', en: 'Your message will be saved for the team to review.' })}
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 sm:p-8">
                {contactSubmitted ? (
                  <div className="space-y-4 py-4">
                    <h3 className="font-display text-xl font-bold text-[#006A4E]">
                      {t.contact.successTitle}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {t.contact.successBody}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSubmitted(false);
                        setContactName('');
                        setContactEmail('');
                        setContactMessage('');
                      }}
                      className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {t.contact.sendAnother}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-medium text-slate-800"
                        >
                          {t.contact.nameLabel}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={t.contact.namePlaceholder}
                          required
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-medium text-slate-800"
                        >
                          {t.contact.emailLabel}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder={t.contact.emailPlaceholder}
                          required
                          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-topic"
                        className="block text-sm font-medium text-slate-800"
                      >
                        {t.contact.topicLabel}
                      </label>
                      <select
                        id="contact-topic"
                        value={contactTopic}
                        onChange={(e) => setContactTopic(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                      >
                        {t.contact.topics.map((topic) => (
                          <option key={topic.value} value={topic.value}>
                            {topic.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-medium text-slate-800"
                      >
                        {t.contact.messageLabel}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={t.contact.messagePlaceholder}
                        required
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                      />
                    </div>

                    {contactError && (
                      <p role="alert" className="text-sm font-medium text-[#DC2626]">
                        {contactError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00503B]"
                    >
                      {contactSubmitting ? pick({ bn: 'পাঠানো হচ্ছে…', en: 'Sending…' }) : t.contact.submitButton}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
