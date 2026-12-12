import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getModuleBySlug, MODULES } from '../data/modules'; import { supabase } from '../lib/supabase';

export function ModuleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, pick } = useLanguage();
  const moduleData = getModuleBySlug(slug);

  const [selectedPhaseIndex, setSelectedPhaseIndex] = useState(0);
  const [interestEmail, setInterestEmail] = useState('');
  const [interestError, setInterestError] = useState<string | null>(null);
  const [interestSubmitted, setInterestSubmitted] = useState(false); const [interestSubmitting, setInterestSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setSelectedPhaseIndex(0);
    setInterestEmail('');
    setInterestError(null);
    setInterestSubmitted(false);
    setImgFailed(false);
  }, [slug]);

  if (!moduleData) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Module not found</h1>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#00503B]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.modulePage.backHome}</span>
        </Link>
      </section>
    );
  }

  const otherModules = MODULES.filter((m) => m.slug !== moduleData.slug);
  const activePhase = moduleData.roadmap[selectedPhaseIndex] ?? moduleData.roadmap[0];

  const handleInterestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInterestError(null);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(interestEmail.trim())) {
      setInterestError(t.auth.validationEmail);
      return;
    }
    if (!supabase) { setInterestError(pick({ bn: 'আগ্রহ সংরক্ষণ করা যাচ্ছে না, Supabase কনফিগার করা নেই।', en: 'Cannot save your interest: Supabase is not configured.' })); return; } setInterestSubmitting(true); const { error } = await supabase.from('contact_messages').insert({ kind: 'module_interest', module_slug: moduleData.slug, name: interestEmail.trim().split('@')[0], email: interestEmail.trim(), subject: 'Module interest', message: 'Early access interest for ' + moduleData.slug }); setInterestSubmitting(false); if (error) { setInterestError(pick({ bn: 'আগ্রহ সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।', en: 'Your interest could not be saved. Please try again.' })); return; } setInterestSubmitted(true);
  };

  return (
    <div className="bg-white">
      {/* Module Hero Header */}
      <section className="bg-[#061428] py-14 text-white lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.modulePage.backHome}</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#67E8F9]">
                <span className="font-mono-num font-semibold">{moduleData.index}</span>
                <span aria-hidden="true">·</span>
                <span>{t.modulePage.foundationStatus}</span>
              </div>

              <h1 className="font-display text-balance mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {pick(moduleData.name)}
              </h1>
              <p className="mt-3 text-lg font-medium text-slate-200">
                {pick(moduleData.subtitle)}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {pick(moduleData.longDescription)}
              </p>

              <div className="mt-6 border-t border-white/15 pt-5 text-sm">
                <span className="text-slate-400">{t.modulePage.audienceLabel}: </span>
                <span className="text-slate-100">{pick(moduleData.targetAudience)}</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-2xl border border-white/15 bg-[#0C2240]">
                {!imgFailed ? (
                  <img
                    src={moduleData.imagePath}
                    alt={pick(moduleData.imageAlt)}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full min-h-[260px] w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] items-center justify-center p-8 text-center">
                    <span className="font-display text-2xl font-bold text-white">
                      {pick(moduleData.name)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Interactive Roadmap */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Planned Core Capabilities */}
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {t.modulePage.capabilitiesTitle}
              </h2>
              <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
                {moduleData.capabilities.map((cap, idx) => (
                  <div key={idx} className="py-5">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      0{idx + 1}. {pick(cap.title)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pick(cap.description)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Preview Highlights */}
              <div className="mt-10">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {t.modulePage.highlightsTitle}
                </h3>
                <ul className="mt-4 space-y-3">
                  {moduleData.previewHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]"
                        aria-hidden="true"
                      />
                      <span>{pick(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Roadmap & Early Access Card */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.modulePage.roadmapTitle}
                </h2>
                <div className="mt-4 flex flex-wrap gap-1.5 rounded-lg bg-slate-200/70 p-1">
                  {moduleData.roadmap.map((step, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedPhaseIndex(idx)}
                      className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        selectedPhaseIndex === idx
                          ? 'bg-white text-[#006A4E] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {pick(step.phase)}
                    </button>
                  ))}
                </div>

                {activePhase && (
                  <div className="mt-5">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {pick(activePhase.title)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pick(activePhase.summary)}
                    </p>
                  </div>
                )}
              </div>

              {/* Early Access / Launch Notification Form */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {t.modulePage.earlyAccessTitle}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{t.modulePage.earlyAccessDesc}</p>

                {interestSubmitted ? (
                  <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-[#006A4E]">
                    {t.modulePage.earlyAccessSuccess}
                  </p>
                ) : (
                  <form onSubmit={handleInterestSubmit} noValidate className="mt-4 space-y-3">
                    <input
                      type="email"
                      value={interestEmail}
                      onChange={(e) => setInterestEmail(e.target.value)}
                      placeholder={t.modulePage.earlyAccessPlaceholder}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                    />
                    {interestError && (
                      <p role="alert" className="text-xs font-medium text-[#DC2626]">
                        {interestError}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="min-h-[42px] w-full rounded-lg bg-[#006A4E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00503B]"
                    >
                      {t.modulePage.earlyAccessSubmit}
                    </button>
                  </form>
                )}

                <p className="mt-3 text-xs text-slate-500">{t.modulePage.earlyAccessDemoNote}</p>
              </div>
            </div>
          </div>

          {/* Explore Other Modules */}
          <div className="mt-16 border-t border-slate-200 pt-12">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {t.modulePage.otherModulesTitle}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {otherModules.map((mod) => (
                <Link
                  key={mod.slug}
                  to={`/modules/${mod.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
                >
                  <div>
                    <span className="font-mono-num text-xs font-semibold text-[#006A4E]">
                      {mod.index}
                    </span>
                    <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                      {pick(mod.name)}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {pick(mod.subtitle)}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E]">
                    <span>{t.modulePage.openModule}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
