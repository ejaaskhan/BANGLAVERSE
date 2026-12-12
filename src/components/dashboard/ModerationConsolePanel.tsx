import { useCallback, useEffect, useState } from 'react';
import { Check, Lock, Trash2, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  deleteModeratedRecord,
  fetchAnnouncements,
  fetchCommunityPosts,
  fetchContentReports,
  fetchEmbassyDirectory,
  fetchLocalServices,
  fetchSupportRequestsForModeration,
  moderateRecordStatus,
  resolveContentReport,
  updateSupportRequestStatus,
} from '../../lib/ecosystemRepo';
import type {
  AnnouncementItem,
  CommunityPostItem,
  ContentReportRecord,
  EmbassyItem,
  LocalServiceItem,
  SupportRequestRecord,
} from '../../types/ecosystem';

type ModTab = 'services' | 'posts' | 'expatriate' | 'announcements' | 'reports';

export function ModerationConsolePanel() {
  const { user, roles } = useAuth();
  const { language, pick } = useLanguage();
  const bn = language === 'bn';

  const isAuthorized = roles.includes('admin') || roles.includes('super_admin') || roles.includes('moderator');

  const [tab, setTab] = useState<ModTab>('services');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [services, setServices] = useState<LocalServiceItem[]>([]);
  const [posts, setPosts] = useState<CommunityPostItem[]>([]);
  const [embassies, setEmbassies] = useState<EmbassyItem[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequestRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [reports, setReports] = useState<ContentReportRecord[]>([]);

  const loadQueues = useCallback(async () => {
    if (!isAuthorized) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [srvRes, gvPosts, pcPosts, embRes, supRes, annRes, repRes] = await Promise.all([
      fetchLocalServices(true),
      fetchCommunityPosts('gramverse', true),
      fetchCommunityPosts('probashi-connect', true),
      fetchEmbassyDirectory(true),
      fetchSupportRequestsForModeration(),
      fetchAnnouncements(true),
      fetchContentReports(),
    ]);
    setServices(srvRes.data);
    setPosts([...gvPosts.data, ...pcPosts.data]);
    setEmbassies(embRes.data);
    setSupportRequests(supRes.data);
    setAnnouncements(annRes.data);
    setReports(repRes.data);
    setLoading(false);
  }, [isAuthorized]);

  useEffect(() => {
    void loadQueues();
  }, [loadQueues]);

  if (!isAuthorized) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#F42A41]" aria-hidden="true" />
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              {bn ? 'মডারেশন অ্যাক্সেস সীমাবদ্ধ' : 'Authorized Moderation Access Required'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {bn
                ? 'স্থানীয় সেবা, কমিউনিটি পোস্ট, প্রবাসী তথ্য, ঘোষণা ও রিপোর্ট অনুমোদন বা অপসারণের অধিকার কেবল অনুমোদিত admin বা moderator ভূমিকার ব্যবহারকারীদের জন্য সংরক্ষিত। ডেটাবেজ স্তরেও PostgreSQL RLS নীতি এটি কার্যকর করে।'
                : 'Only users assigned the admin or moderator role in user_roles can approve, reject, or remove directory listings, community posts, announcements, or user reports. This is enforced both here and in PostgreSQL RLS.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const runAction = async (fn: () => Promise<{ error: string | null }>, okMsg: string) => {
    setFeedback(null);
    setError(null);
    const res = await fn();
    if (res.error) {
      setError(res.error);
      return;
    }
    setFeedback(okMsg);
    await loadQueues();
  };

  const tabs: { key: ModTab; label: string; count: number }[] = [
    { key: 'services', label: bn ? 'স্থানীয় সেবা' : 'Local Services', count: services.length },
    { key: 'posts', label: bn ? 'কমিউনিটি পোস্ট' : 'Community Posts', count: posts.length },
    {
      key: 'expatriate',
      label: bn ? 'প্রবাসী তথ্য ও সহায়তা' : 'Expatriate Info',
      count: embassies.length + supportRequests.length,
    },
    { key: 'announcements', label: bn ? 'ঘোষণা' : 'Announcements', count: announcements.length },
    { key: 'reports', label: bn ? 'ইউজার রিপোর্ট' : 'User Reports', count: reports.length },
  ];

  return (
    <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900">
          {bn ? 'অ্যাডমিন ও মডারেশন কনসোল' : 'Admin & Moderation Console'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {bn
            ? 'স্থানীয় সেবা, কমিউনিটি পোস্ট, প্রবাসী তথ্য, ঘোষণা এবং ব্যবহারকারীদের রিপোর্ট পর্যালোচনা করুন।'
            : 'Review, approve, reject, or remove local services, community posts, expatriate information, announcements, and user reports.'}
        </p>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === item.key
                ? 'bg-white text-[#061428] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}{' '}
            <span className="font-mono-num ml-1 text-[11px] opacity-70">({item.count})</span>
          </button>
        ))}
      </div>

      {feedback && <p className="text-sm font-medium text-[#006A4E]">{feedback}</p>}
      {error && (
        <p role="alert" className="text-sm font-medium text-[#DC2626]">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {tab === 'services' &&
            services.map((srv) => (
              <div
                key={srv.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    <span className="font-mono-num uppercase">{srv.moderationStatus}</span> ·{' '}
                    {srv.providerName}
                  </p>
                  <p className="font-display text-sm font-bold text-slate-900">{pick(srv.name)}</p>
                  <p className="text-xs text-slate-600">{pick(srv.locationPath)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(
                        () => moderateRecordStatus('local_services', srv.id, 'approved', user!.id),
                        bn ? 'সেবা অনুমোদিত হয়েছে।' : 'Service approved.'
                      )
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00503B]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{bn ? 'অনুমোদন' : 'Approve'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(
                        () => moderateRecordStatus('local_services', srv.id, 'rejected', user!.id),
                        bn ? 'সেবা বাতিল করা হয়েছে।' : 'Service rejected.'
                      )
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>{bn ? 'প্রত্যাখ্যান' : 'Reject'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(
                        () => deleteModeratedRecord('local_services', srv.id),
                        bn ? 'সেবা অপসারণ করা হয়েছে।' : 'Service removed.'
                      )
                    }
                    aria-label="Delete"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#F42A41] hover:text-[#F42A41]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {tab === 'posts' &&
            posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    <span className="font-mono-num uppercase">{post.moderationStatus}</span> ·{' '}
                    {post.moduleKey} · {post.postType}
                  </p>
                  <p className="font-display text-sm font-bold text-slate-900">{pick(post.title)}</p>
                  <p className="truncate text-xs text-slate-600">{pick(post.body)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(
                        () => moderateRecordStatus('community_posts', post.id, 'approved', user!.id),
                        bn ? 'পোস্ট অনুমোদিত হয়েছে।' : 'Post approved.'
                      )
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{bn ? 'অনুমোদন' : 'Approve'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(
                        () => deleteModeratedRecord('community_posts', post.id),
                        bn ? 'পোস্ট অপসারণ করা হয়েছে।' : 'Post removed.'
                      )
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#F42A41]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{bn ? 'অপসারণ' : 'Remove'}</span>
                  </button>
                </div>
              </div>
            ))}

          {tab === 'expatriate' && (
            <div className="space-y-6 py-4">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  {bn ? 'দূতাবাস ও প্রবাসী তথ্য তালিকা' : 'Embassy & Expatriate Directory Entries'}
                </h2>
                <div className="mt-2 divide-y divide-slate-100">
                  {embassies.map((emb) => (
                    <div
                      key={emb.id}
                      className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {pick(emb.missionName)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {emb.countryCode.toUpperCase()} · {emb.moderationStatus}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            () =>
                              moderateRecordStatus(
                                'embassy_directory',
                                emb.id,
                                emb.moderationStatus === 'approved' ? 'pending' : 'approved',
                                user!.id
                              ),
                            bn ? 'অবস্থা হালনাগাদ হয়েছে।' : 'Directory status updated.'
                          )
                        }
                        className="min-h-[34px] rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {emb.moderationStatus === 'approved'
                          ? bn
                            ? 'পেন্ডিং করুন'
                            : 'Set Pending'
                          : bn
                          ? 'অনুমোদন করুন'
                          : 'Approve'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  {bn ? 'গোপনীয় প্রবাসী ও পরিবার সহায়তা অনুরোধ' : 'Private Support Requests'}
                </h2>
                {supportRequests.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    {bn ? 'কোনো সক্রিয় সাপোর্ট অনুরোধ নেই।' : 'No private support requests in queue.'}
                  </p>
                ) : (
                  <div className="mt-2 divide-y divide-slate-100">
                    {supportRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-xs text-slate-500">
                            {req.request_type} · {req.country_code.toUpperCase()} ·{' '}
                            <span className="font-mono-num">{req.status}</span>
                          </p>
                          <p className="text-sm font-semibold text-slate-900">
                            {req.requester_name} ({req.home_district})
                          </p>
                          <p className="text-xs text-slate-600">{req.details}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void runAction(
                              () => updateSupportRequestStatus(req.id, 'resolved', user!.id),
                              bn ? 'অনুরোধ সমাধান হিসেবে চিহ্নিত হয়েছে।' : 'Support request resolved.'
                            )
                          }
                          className="min-h-[34px] rounded-lg bg-[#006A4E] px-3 py-1 text-xs font-semibold text-white shrink-0"
                        >
                          {bn ? 'সমাধান চিহ্নিত করুন' : 'Mark Resolved'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'announcements' &&
            announcements.map((ann) => (
              <div
                key={ann.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    <span className="font-mono-num uppercase">{ann.moderationStatus}</span> ·{' '}
                    {ann.priority}
                  </p>
                  <p className="font-display text-sm font-bold text-slate-900">{pick(ann.title)}</p>
                  <p className="text-xs text-slate-600">{pick(ann.body)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(
                        () => moderateRecordStatus('announcements', ann.id, 'approved', user!.id),
                        bn ? 'ঘোষণা অনুমোদিত হয়েছে।' : 'Announcement approved.'
                      )
                    }
                    className="min-h-[36px] rounded-lg bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {bn ? 'অনুমোদন' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(
                        () => deleteModeratedRecord('announcements', ann.id),
                        bn ? 'ঘোষণা মুছে ফেলা হয়েছে।' : 'Announcement removed.'
                      )
                    }
                    className="min-h-[36px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#F42A41]"
                  >
                    {bn ? 'অপসারণ' : 'Remove'}
                  </button>
                </div>
              </div>
            ))}

          {tab === 'reports' &&
            (reports.length === 0 ? (
              <p className="py-6 text-sm text-slate-500">
                {bn ? 'এই মুহূর্তে কোনো ইউজার রিপোর্ট নেই।' : 'No user content reports in queue.'}
              </p>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono-num uppercase">{rep.status}</span> ·{' '}
                      {rep.target_type} · {rep.reason}
                    </p>
                    <p className="font-display text-sm font-bold text-slate-900">
                      {rep.target_title}
                    </p>
                    {rep.details && <p className="text-xs text-slate-600">{rep.details}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void runAction(
                          () => resolveContentReport(rep.id, 'resolved', user!.id),
                          bn ? 'রিপোর্ট সমাধান হয়েছে।' : 'Report marked resolved.'
                        )
                      }
                      className="min-h-[36px] rounded-lg bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {bn ? 'সমাধান' : 'Resolve'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void runAction(
                          () => resolveContentReport(rep.id, 'dismissed', user!.id),
                          bn ? 'রিপোর্ট বাতিল হয়েছে।' : 'Report dismissed.'
                        )
                      }
                      className="min-h-[36px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      {bn ? 'খারিজ' : 'Dismiss'}
                    </button>
                  </div>
                </div>
              ))
            ))}
        </div>
      )}
    </div>
  );
}
