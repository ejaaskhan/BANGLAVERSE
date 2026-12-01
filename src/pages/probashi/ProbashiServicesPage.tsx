import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Flag, Plus, Search, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { PROBASHI_CORE_SERVICES, TOP_8_COUNTRIES } from '../../data/probashiData';
import { fetchCommunityPosts, submitCommunityPost } from '../../lib/ecosystemRepo';
import type { CommunityPostItem } from '../../types/ecosystem';
import { ProbashiShell } from '../../components/ProbashiShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { ReportContentModal } from '../../components/ReportContentModal';

export function ProbashiServicesPage() {
  const { language, pick } = useLanguage();
  const { user, profile, isConfigured } = useAuth();
  const [searchParams] = useSearchParams();
  const bn = language === 'bn';

  const [query, setQuery] = useState('');
  const [activeGuideId, setActiveGuideId] = useState(
    searchParams.get('guide') || PROBASHI_CORE_SERVICES[0].id
  );
  const [communityPosts, setCommunityPosts] = useState<CommunityPostItem[]>([]);
  const [showPostForm, setShowPostForm] = useState(false);
  const [postCountry, setPostCountry] = useState('uae');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postMsg, setPostMsg] = useState<string | null>(null);
  const [postErr, setPostErr] = useState<string | null>(null);
  const [reportPost, setReportPost] = useState<CommunityPostItem | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    void fetchCommunityPosts('probashi-connect').then((res) => setCommunityPosts(res.data));
  }, []);

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PROBASHI_CORE_SERVICES;
    return PROBASHI_CORE_SERVICES.filter((g) =>
      `${g.title.bn} ${g.title.en} ${g.summary.bn} ${g.summary.en} ${g.details.bn} ${g.details.en}`
        .toLowerCase()
        .includes(q)
    );
  }, [query]);

  const activeGuide =
    filteredGuides.find((g) => g.id === activeGuideId) ?? filteredGuides[0] ?? null;

  const handleCommunitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostErr(null);
    setPostMsg(null);
    if (postTitle.trim().length < 4 || postBody.trim().length < 10) {
      setPostErr(
        bn
          ? 'অনুগ্রহ করে স্পষ্ট শিরোনাম এবং বিস্তারিত বার্তা লিখুন।'
          : 'Please enter a clear title and message.'
      );
      return;
    }

    if (!isConfigured || !user) {
      setPostMsg(
        bn
          ? 'প্রিভিউ মোড: প্রবাসী কমিউনিটিতে পোস্ট প্রকাশের জন্য Supabase কনফিগার করে লগইন করুন।'
          : 'Preview mode: configure Supabase and sign in to publish moderated community posts.'
      );
      return;
    }

    const res = await submitCommunityPost({
      userId: user.id,
      moduleKey: 'probashi-connect',
      postType: 'post',
      countryCode: postCountry,
      title: postTitle,
      body: postBody,
      authorLabel: profile?.display_name || profile?.full_name || user.email || 'Member',
    });

    if (!res.ok) {
      setPostErr(res.error ?? 'Failed to publish post.');
      return;
    }

    setPostMsg(
      bn
        ? 'আপনার পোস্টটি মডারেটর অনুমোদনের জন্য জমা হয়েছে।'
        : 'Your post has been queued for moderator review.'
    );
    setPostTitle('');
    setPostBody('');
  };

  return (
    <ProbashiShell>
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        <div>
          <p className="text-xs font-semibold text-[#006A4E]">
            {bn ? '১০টি মূল সেবা নির্দেশিকা' : 'All 10 Core Expatriate Services'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {bn ? 'প্রবাসী সেবা গাইড ও কমিউনিটি' : 'Expatriate Service Guides & Community'}
          </h1>
        </div>

        <SampleDataNotice
          tone="disclaimer"
          title={bn ? 'তথ্যগত সহায়তা বনাম সরকারি সেবা' : 'Informational Guidance vs. Official Government Services'}
          body={
            bn
              ? 'নিচের ১০টি সেবার প্রতিটি চেকলিস্ট সাধারণ সচেতনতা ও প্রস্তুতির জন্য তৈরি। চূড়ান্ত সরকারি আবেদন, ফি ও আইনি সিদ্ধান্তের জন্য সর্বদা সংশ্লিষ্ট দেশের অফিসিয়াল কর্তৃপক্ষের নির্দেশনা অনুসরণ করুন।'
              : 'Every guide below is an independent preparation checklist. Always complete official passport, visa, and legal filings exclusively through verified government channels.'
          }
        />

        {/* Search across all 10 Core Services */}
        <div className="relative max-w-xl">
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
                ? '১০টি সেবার মধ্যে খুঁজুন (যেমন: পাসপোর্ট, রেমিট্যান্স, ভিসা, ভ্রমণ)...'
                : 'Search across all 10 core services (e.g. passport, remittance, visa, travel)...'
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm focus:border-[#006A4E] focus:outline-none"
          />
        </div>

        {/* Master-Detail Layout for the 10 Services */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-5">
            {filteredGuides.map((g) => {
              const selected = activeGuide?.id === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGuideId(g.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#061428] bg-[#061428] text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`font-mono-num text-xs font-semibold ${
                      selected ? 'text-[#67E8F9]' : 'text-[#006A4E]'
                    }`}
                  >
                    {g.index}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold">{pick(g.title)}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        selected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {pick(g.summary)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {activeGuide ? (
              <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <span className="font-mono-num text-xs font-semibold text-[#006A4E]">
                  {activeGuide.index} / 10
                </span>
                <h2 className="font-display mt-2 text-2xl font-bold text-slate-900">
                  {pick(activeGuide.title)}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {pick(activeGuide.details)}
                </p>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {bn ? 'প্রস্তুতি চেকলিস্ট' : 'Preparation Checklist'}
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {activeGuide.checklist.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]"
                          aria-hidden="true"
                        />
                        <span>{pick(item)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50/75 p-4 text-xs leading-relaxed text-slate-700">
                  {pick(activeGuide.disclaimer)}
                </p>

                {activeGuide.relatedRoute && (
                  <Link
                    to={activeGuide.relatedRoute}
                    className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00503B]"
                  >
                    <span>{bn ? 'সংশ্লিষ্ট বিভাগে যান' : 'Open related section'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-sm text-slate-600">
                {bn ? 'কোনো গাইড পাওয়া যায়নি।' : 'No service guides matched your search.'}
              </div>
            )}
          </div>
        </div>

        {/* Expatriate Community Board */}
        <section className="border-t border-slate-200 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? 'সেবা ০৮ · প্রবাসী কমিউনিটি' : 'Service 08 · Expatriate Community'}
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-slate-900">
                {bn ? 'প্রবাসী অভিজ্ঞতা ও কমিউনিটি আলোচনা' : 'Expatriate Community Board'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowPostForm((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#061428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#006A4E]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{bn ? 'অভিজ্ঞতা শেয়ার করুন' : 'Share Experience'}</span>
            </button>
          </div>

          {showPostForm && (
            <form
              onSubmit={handleCommunitySubmit}
              className="mt-5 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {bn ? 'নতুন প্রবাসী কমিউনিটি পোস্ট' : 'New Expatriate Community Post'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <select
                  value={postCountry}
                  onChange={(e) => setPostCountry(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {TOP_8_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {pick(c.name)}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder={bn ? 'পোস্টের শিরোনাম' : 'Post headline'}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2"
                />
              </div>
              <textarea
                rows={3}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder={
                  bn
                    ? 'ব্যক্তিগত ফোন বা পাসপোর্ট নম্বর ছাড়া আপনার অভিজ্ঞতা লিখুন...'
                    : 'Share helpful tips without posting private phone or passport numbers...'
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              {postErr && <p className="text-xs font-medium text-[#DC2626]">{postErr}</p>}
              {postMsg && <p className="text-xs font-medium text-[#006A4E]">{postMsg}</p>}
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-[#006A4E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#00503B]"
              >
                {bn ? 'অনুমোদনের জন্য জমা দিন' : 'Submit for Moderation'}
              </button>
            </form>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {communityPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{pick(post.locationLabel)}</span>
                    <button
                      type="button"
                      onClick={() => setReportPost(post)}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-[#F42A41]"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{bn ? 'রিপোর্ট' : 'Report'}</span>
                    </button>
                  </div>
                  <h3 className="font-display mt-2 text-base font-bold text-slate-900">
                    {pick(post.title)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {pick(post.body)}
                  </p>
                </div>
                <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  {post.authorLabel}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <ReportContentModal
        open={Boolean(reportPost)}
        onClose={() => setReportPost(null)}
        targetType="community_post"
        targetId={reportPost?.id ?? ''}
        targetTitle={reportPost ? pick(reportPost.title) : ''}
      />
    </ProbashiShell>
  );
}
