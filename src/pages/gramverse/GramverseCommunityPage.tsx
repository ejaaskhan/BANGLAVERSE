import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Flag, MapPin, Plus, Search, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchAnnouncements,
  fetchCommunityEvents,
  fetchCommunityPosts,
  submitCommunityPost,
} from '../../lib/ecosystemRepo';
import type {
  AnnouncementItem,
  CommunityEventItem,
  CommunityPostItem,
  CommunityPostType,
  ReportTargetType,
} from '../../types/ecosystem';
import { GramverseShell } from '../../components/GramverseShell';
import { DetailDrawer } from '../../components/DetailDrawer';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { ReportContentModal } from '../../components/ReportContentModal';

type CommunityFilter = 'all' | CommunityPostType | 'events';

type DrawerItem =
  | { kind: 'post'; item: CommunityPostItem }
  | { kind: 'event'; item: CommunityEventItem }
  | { kind: 'announcement'; item: AnnouncementItem };

const POST_TYPE_LABELS: Record<CommunityPostType, { bn: string; en: string }> = {
  post: { bn: 'কমিউনিটি পোস্ট', en: 'Community Posts' },
  announcement: { bn: 'স্থানীয় ঘোষণা', en: 'Local Announcements' },
  lost_found: { bn: 'হারানো ও প্রাপ্তি', en: 'Lost & Found' },
  help_request: { bn: 'সহায়তা অনুরোধ', en: 'Help Requests' },
  notice: { bn: 'পাবলিক নোটিশ', en: 'Public Notice Board' },
};

export function GramverseCommunityPage() {
  const { language, pick } = useLanguage();
  const { user, profile, isConfigured } = useAuth();
  const bn = language === 'bn';

  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [events, setEvents] = useState<CommunityEventItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<CommunityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showComposer, setShowComposer] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<DrawerItem | null>(null);

  // Composer state
  const [postType, setPostType] = useState<CommunityPostType>('post');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitErr, setSubmitErr] = useState<string | null>(null);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [reportModal, setReportModal] = useState<{
    type: ReportTargetType;
    id: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    void Promise.all([
      fetchCommunityPosts('gramverse'),
      fetchCommunityEvents(),
      fetchAnnouncements(),
    ]).then(([postRes, evtRes, annRes]) => {
      setPosts(postRes.data);
      setEvents(evtRes.data);
      setAnnouncements(annRes.data.filter((a) => a.moduleKey !== 'probashi-connect'));
    });
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    if (activeFilter === 'events') return [];
    return posts.filter((p) => {
      if (activeFilter !== 'all' && p.postType !== activeFilter) return false;
      if (!normalizedQuery) return true;
      const hay = `${p.title.bn} ${p.title.en} ${p.body.bn} ${p.body.en} ${p.locationLabel.bn} ${p.locationLabel.en} ${p.authorLabel}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [posts, activeFilter, normalizedQuery]);

  const filteredEvents = useMemo(() => {
    if (activeFilter !== 'all' && activeFilter !== 'events') return [];
    return events.filter((evt) => {
      if (!normalizedQuery) return true;
      const hay = `${evt.title.bn} ${evt.title.en} ${evt.description.bn} ${evt.description.en} ${evt.venue.bn} ${evt.venue.en} ${evt.organizer.bn} ${evt.organizer.en}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [events, activeFilter, normalizedQuery]);

  const handleComposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitErr(null);
    setSubmitMsg(null);

    if (title.trim().length < 4 || body.trim().length < 10) {
      setSubmitErr(
        bn
          ? 'অনুগ্রহ করে শিরোনাম (কমপক্ষে ৪ অক্ষর) এবং বিস্তারিত বিবরণ (কমপক্ষে ১০ অক্ষর) লিখুন।'
          : 'Please enter a title (min 4 characters) and message (min 10 characters).'
      );
      return;
    }

    if (!isConfigured || !user) {
      setSubmitMsg(
        bn
          ? 'প্রিভিউ মোড: পোস্ট প্রকাশের জন্য Supabase কনফিগার করে লগইন করুন। প্রতিটি পোস্ট মডারেটর অনুমোদনের পর প্রকাশ পায়।'
          : 'Preview mode: configure Supabase and sign in to publish posts into the moderation queue.'
      );
      return;
    }

    setSubmitting(true);
    const res = await submitCommunityPost({
      userId: user.id,
      moduleKey: 'gramverse',
      postType,
      title,
      body,
      authorLabel: profile?.display_name || profile?.full_name || user.email || 'Member',
    });
    setSubmitting(false);

    if (!res.ok) {
      setSubmitErr(res.error ?? 'Unable to publish post.');
      return;
    }

    setSubmitMsg(
      bn
        ? 'আপনার পোস্ট মডারেটর পর্যালোচনার জন্য জমা হয়েছে।'
        : 'Your post has been submitted for moderator review.'
    );
    setTitle('');
    setBody('');
  };

  const filterOptions: { key: CommunityFilter; label: string; count: number }[] = [
    { key: 'all', label: bn ? 'সবগুলো' : 'All', count: posts.length + events.length },
    { key: 'post', label: pick(POST_TYPE_LABELS.post), count: posts.filter((p) => p.postType === 'post').length },
    { key: 'announcement', label: pick(POST_TYPE_LABELS.announcement), count: posts.filter((p) => p.postType === 'announcement').length },
    { key: 'lost_found', label: pick(POST_TYPE_LABELS.lost_found), count: posts.filter((p) => p.postType === 'lost_found').length },
    { key: 'events', label: bn ? 'কমিউনিটি ইভেন্ট' : 'Community Events', count: events.length },
    { key: 'help_request', label: pick(POST_TYPE_LABELS.help_request), count: posts.filter((p) => p.postType === 'help_request').length },
    { key: 'notice', label: pick(POST_TYPE_LABELS.notice), count: posts.filter((p) => p.postType === 'notice').length },
  ];

  return (
    <GramverseShell>
      <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-10 sm:px-6 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#006A4E]">
              {bn ? 'মডারেটেড কমিউনিটি বোর্ড' : 'Moderated Village Community'}
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {bn ? 'কমিউনিটি, ইভেন্ট ও পাবলিক নোটিশ বোর্ড' : 'Community, Events & Public Notice Board'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {bn
                ? 'স্থানীয় ঘোষণা, হারানো ও প্রাপ্তি, সহায়তা অনুরোধ, গ্রামীণ মেলা-ইভেন্ট এবং পাবলিক নোটিশ খুঁজুন ও বিস্তারিত দেখুন।'
                : 'Browse village announcements, lost & found reports, help requests, community events, and local public notices.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowComposer((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#006A4E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00503B] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{bn ? 'নতুন পোস্ট / অনুরোধ' : 'New Post / Request'}</span>
          </button>
        </div>

        <SampleDataNotice
          title={bn ? 'নমুনা কমিউনিটি পোস্ট ও মডারেশন নীতি' : 'Sample Community Feed & Moderation Policy'}
          body={
            bn
              ? 'ব্যক্তিগত ফোন নম্বর, এনআইডি বা সংবেদনশীল তথ্য কখনো পাবলিক পোস্টে দেবেন না। যেকোনো বিভ্রান্তিকর বা অনুপযুক্ত পোস্ট রিপোর্ট বাটনের মাধ্যমে মডারেটরদের জানাতে পারবেন।'
              : 'Never share sensitive personal IDs or private financial details in public posts. Use the Report control on any entry to flag content for authorized moderators.'
          }
        />

        {/* Post Composer */}
        {showComposer && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'কমিউনিটিতে পোস্ট জমা দিন' : 'Submit a community post'}
              </h2>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleComposeSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    {bn ? 'ধরন নির্বাচন করুন' : 'Post Type'}
                  </label>
                  <select
                    value={postType}
                    onChange={(e) => setPostType(e.target.value as CommunityPostType)}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {(Object.keys(POST_TYPE_LABELS) as CommunityPostType[]).map((k) => (
                      <option key={k} value={k}>
                        {pick(POST_TYPE_LABELS[k])}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">
                    {bn ? 'শিরোনাম' : 'Headline'}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={bn ? 'সংক্ষিপ্ত ও স্পষ্ট শিরোনাম লিখুন' : 'Write a clear headline'}
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {bn ? 'বিস্তারিত বিবরণ' : 'Details'}
                </label>
                <textarea
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              {submitErr && (
                <p role="alert" className="text-sm font-medium text-[#DC2626]">
                  {submitErr}
                </p>
              )}
              {submitMsg && <p className="text-sm font-medium text-[#006A4E]">{submitMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] rounded-lg bg-[#061428] px-5 py-2 text-sm font-semibold text-white hover:bg-[#006A4E]"
              >
                {submitting
                  ? bn
                    ? 'জমা হচ্ছে...'
                    : 'Submitting...'
                  : bn
                  ? 'অনুমোদনের জন্য জমা দিন'
                  : 'Submit for Moderation'}
              </button>
            </form>
          </div>
        )}

        {/* Search & Category Filter Toolbar */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                bn
                  ? 'শিরোনাম, গ্রাম, উপজেলা বা ইভেন্টের নাম লিখে খুঁজুন...'
                  : 'Search posts, lost & found, help requests, villages, or events...'
              }
              className="min-h-[44px] w-full rounded-lg border border-slate-300 pl-10 pr-4 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5">
            {filterOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setActiveFilter(opt.key)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeFilter === opt.key
                    ? 'bg-white text-[#006A4E] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}{' '}
                <span className="font-mono-num text-[11px] opacity-70">({opt.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-Column Community Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Feed Column */}
          <div className="space-y-6 lg:col-span-8">
            {filteredEvents.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {bn ? 'আসন্ন কমিউনিটি ইভেন্ট' : 'Upcoming Community Events'}
                </h2>
                {filteredEvents.map((evt) => (
                  <article
                    key={evt.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 font-mono-num font-medium text-[#006A4E]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {new Date(evt.eventDate).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setReportModal({
                            type: 'community_event',
                            id: evt.id,
                            title: pick(evt.title),
                          })
                        }
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-[#F42A41]"
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span>{bn ? 'রিপোর্ট' : 'Report'}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveDrawer({ kind: 'event', item: evt })}
                      className="mt-2 block text-left"
                    >
                      <h3 className="font-display text-lg font-bold text-slate-900 transition-colors hover:text-[#006A4E]">
                        {pick(evt.title)}
                      </h3>
                    </button>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pick(evt.description)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {pick(evt.venue)} · {pick(evt.organizer)}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveDrawer({ kind: 'event', item: evt })}
                        className="font-semibold text-[#006A4E] hover:underline"
                      >
                        {bn ? 'বিস্তারিত দেখুন →' : 'View Details →'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeFilter !== 'events' && (
              <div className="space-y-4">
                {filteredPosts.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
                    {bn
                      ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো কমিউনিটি পোস্ট পাওয়া যায়নি।'
                      : 'No community posts matched your current filter or search query.'}
                  </div>
                ) : (
                  filteredPosts.map((post) => (
                    <article
                      key={post.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#006A4E]">
                            {pick(POST_TYPE_LABELS[post.postType])}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{pick(post.locationLabel)}</span>
                          {post.isSample && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{bn ? 'নমুনা' : 'Sample'}</span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setReportModal({
                              type: 'community_post',
                              id: post.id,
                              title: pick(post.title),
                            })
                          }
                          className="inline-flex items-center gap-1 text-slate-400 hover:text-[#F42A41]"
                        >
                          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{bn ? 'রিপোর্ট' : 'Report'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveDrawer({ kind: 'post', item: post })}
                        className="mt-2 block text-left"
                      >
                        <h3 className="font-display text-lg font-bold text-slate-900 transition-colors hover:text-[#006A4E]">
                          {pick(post.title)}
                        </h3>
                      </button>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {pick(post.body)}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                        <p>
                          {post.authorLabel} ·{' '}
                          <span className="font-mono-num">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveDrawer({ kind: 'post', item: post })}
                          className="font-semibold text-[#006A4E] hover:underline"
                        >
                          {bn ? 'সম্পূর্ণ পড়ুন →' : 'Inspect Entry →'}
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Public Notice Board Sidebar */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'পাবলিক নোটিশ বোর্ড' : 'Public Notice Board'}
              </h2>
              <div className="mt-4 divide-y divide-slate-200">
                {announcements.map((ann) => (
                  <div key={ann.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#F42A41]">
                        {ann.priority === 'important'
                          ? bn
                            ? 'গুরুত্বপূর্ণ'
                            : 'Important'
                          : bn
                          ? 'নোটিশ'
                          : 'Notice'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setReportModal({
                            type: 'announcement',
                            id: ann.id,
                            title: pick(ann.title),
                          })
                        }
                        className="text-slate-400 hover:text-[#F42A41]"
                      >
                        {bn ? 'রিপোর্ট' : 'Report'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveDrawer({ kind: 'announcement', item: ann })}
                      className="mt-1 block text-left"
                    >
                      <h3 className="font-display text-sm font-bold text-slate-900 hover:text-[#006A4E]">
                        {pick(ann.title)}
                      </h3>
                    </button>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {pick(ann.body)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Community Item Detail Drawer */}
      <DetailDrawer
        open={Boolean(activeDrawer)}
        onClose={() => setActiveDrawer(null)}
        kicker={
          activeDrawer?.kind === 'post'
            ? pick(POST_TYPE_LABELS[activeDrawer.item.postType])
            : activeDrawer?.kind === 'event'
            ? bn
              ? 'কমিউনিটি ইভেন্ট'
              : 'Community Event'
            : bn
            ? 'পাবলিক নোটিশ'
            : 'Public Notice'
        }
        title={activeDrawer ? pick(activeDrawer.item.title) : ''}
        subtitle={
          activeDrawer?.kind === 'post'
            ? `${pick(activeDrawer.item.locationLabel)} · ${activeDrawer.item.authorLabel}`
            : activeDrawer?.kind === 'event'
            ? `${pick(activeDrawer.item.venue)} · ${new Date(activeDrawer.item.eventDate).toLocaleDateString()}`
            : activeDrawer?.kind === 'announcement'
            ? new Date(activeDrawer.item.createdAt).toLocaleDateString()
            : undefined
        }
        footer={
          activeDrawer && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {bn ? 'নমুনা কমিউনিটি রেকর্ড · মডারেশন সুরক্ষিত' : 'Sample community entry · Moderation protected'}
              </span>
              <button
                type="button"
                onClick={() => {
                  const current = activeDrawer;
                  setActiveDrawer(null);
                  setReportModal({
                    type:
                      current.kind === 'post'
                        ? 'community_post'
                        : current.kind === 'event'
                        ? 'community_event'
                        : 'announcement',
                    id: current.item.id,
                    title: pick(current.item.title),
                  });
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#F42A41] hover:underline"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{bn ? 'রিপোর্ট করুন' : 'Report Entry'}</span>
              </button>
            </div>
          )
        }
      >
        {activeDrawer?.kind === 'post' && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-700">{pick(activeDrawer.item.body)}</p>
            <dl className="divide-y divide-slate-100 border-y border-slate-200 text-xs">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">{bn ? 'অবস্থান' : 'Location'}</dt>
                <dd className="font-medium text-slate-900">{pick(activeDrawer.item.locationLabel)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">{bn ? 'প্রকাশক' : 'Posted By'}</dt>
                <dd className="font-medium text-slate-900">{activeDrawer.item.authorLabel}</dd>
              </div>
              {activeDrawer.item.contactHint && (
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-500">{bn ? 'যোগাযোগের নির্দেশনা' : 'Contact Desk'}</dt>
                  <dd className="font-medium text-[#006A4E]">{activeDrawer.item.contactHint}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">{bn ? 'তারিখ' : 'Date'}</dt>
                <dd className="font-mono-num text-slate-900">
                  {new Date(activeDrawer.item.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {activeDrawer?.kind === 'event' && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-700">
              {pick(activeDrawer.item.description)}
            </p>
            <dl className="divide-y divide-slate-100 border-y border-slate-200 text-xs">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">{bn ? 'আয়োজক' : 'Organizer'}</dt>
                <dd className="font-medium text-slate-900">{pick(activeDrawer.item.organizer)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">{bn ? 'স্থান' : 'Venue'}</dt>
                <dd className="font-medium text-slate-900">{pick(activeDrawer.item.venue)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-slate-500">{bn ? 'তারিখ' : 'Scheduled Date'}</dt>
                <dd className="font-mono-num font-medium text-[#006A4E]">
                  {new Date(activeDrawer.item.eventDate).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {activeDrawer?.kind === 'announcement' && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-700">{pick(activeDrawer.item.body)}</p>
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              {bn
                ? 'এই নোটিশটি গ্রামভার্স কমিউনিটি বুলেটিনের নমুনা অংশ। স্থানীয় সরকারি বা জরুরি সিদ্ধান্তের জন্য সংশ্লিষ্ট ইউনিয়ন পরিষদ বা উপজেলা প্রশাসনের অফিসিয়াল বিজ্ঞপ্তি যাচাই করুন।'
                : 'This bulletin is a sample GRAMVERSE community notice. Verify official public directives directly with your local Union Parishad or Upazila administration.'}
            </p>
          </div>
        )}
      </DetailDrawer>

      <ReportContentModal
        open={Boolean(reportModal)}
        onClose={() => setReportModal(null)}
        targetType={reportModal?.type ?? 'community_post'}
        targetId={reportModal?.id ?? ''}
        targetTitle={reportModal?.title ?? ''}
      />
    </GramverseShell>
  );
}
