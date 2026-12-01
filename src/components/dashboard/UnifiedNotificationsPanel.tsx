import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink, Info } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { fetchUserAppointments } from '../../lib/doctorKhanaRepo';
import { fetchSystemStatus } from '../../lib/centralAdminRepo';
import type {
  NotificationCategory,
  NotificationRecord,
  SystemStatusSnapshot,
} from '../../types/database';

const CATEGORY_TABS: Array<{ key: 'all' | NotificationCategory; bn: string; en: string }> = [
  { key: 'all', bn: 'সকল বিজ্ঞপ্তি', en: 'All Alerts' },
  { key: 'appointment', bn: 'অ্যাপয়েন্টমেন্ট', en: 'Appointments' },
  { key: 'learning', bn: 'পড়াশোনা', en: 'Learning' },
  { key: 'community', bn: 'কমিউনিটি', en: 'Community' },
  { key: 'service_request', bn: 'সেবা অনুরোধ', en: 'Service Requests' },
  { key: 'announcement', bn: 'ঘোষণা', en: 'Announcements' },
];

export function UnifiedNotificationsPanel() {
  const { user, notifications, markNotificationRead } = useAuth();
  const { language, t } = useLanguage();
  const isBn = language === 'bn';

  const [category, setCategory] = useState<'all' | NotificationCategory>('all');
  const [derivedAlerts, setDerivedAlerts] = useState<NotificationRecord[]>([]);
  const [sysStatus, setSysStatus] = useState<SystemStatusSnapshot | null>(null);
  const [localReadIds, setLocalReadIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchUserAppointments(user?.id),
      fetchSystemStatus(),
    ]).then(([appts, statusSnap]) => {
      if (!active) return;
      setSysStatus(statusSnap);
      const apptNotifications: NotificationRecord[] = appts.slice(0, 6).map((a) => ({
        id: `appt-notif-${a.id}`,
        user_id: user?.id || '',
        module_key: 'digital-doctor-khana',
        category: 'appointment',
        title_bn: `অ্যাপয়েন্টমেন্ট অবস্থা: ${a.doctor_name_snapshot}`,
        title_en: `Appointment Status: ${a.doctor_name_snapshot}`,
        body_bn: `পছন্দের তারিখ ${a.preferred_date} (${a.preferred_time_slot}) — বর্তমান অবস্থা: ${a.status.replace('_', ' ')}।`,
        body_en: `Preferred date ${a.preferred_date} (${a.preferred_time_slot}) — Current status: ${a.status.replace('_', ' ')}.`,
        action_url: '/modules/digital-doctor-khana/appointments',
        is_read: false,
        created_at: a.updated_at || a.created_at,
      }));
      setDerivedAlerts(apptNotifications);
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const combined = useMemo(() => {
    const merged = [...notifications, ...derivedAlerts].map((n) => ({
      ...n,
      category: n.category || (n.module_key === 'porashona-360' ? 'learning' : n.module_key === 'digital-doctor-khana' ? 'appointment' : n.module_key === 'gramverse' ? 'community' : n.module_key === 'probashi-connect' ? 'service_request' : 'announcement'),
      is_read: n.is_read || Boolean(localReadIds[n.id]),
    }));
    merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    if (category === 'all') return merged;
    return merged.filter((item) => item.category === category);
  }, [notifications, derivedAlerts, localReadIds, category]);

  const unreadIds = combined.filter((n) => !n.is_read).map((n) => n.id);

  const handleMarkOne = async (note: NotificationRecord) => {
    setLocalReadIds((prev) => ({ ...prev, [note.id]: true }));
    if (!note.id.startsWith('appt-notif-')) {
      await markNotificationRead(note.id);
    }
  };

  const handleMarkAll = async () => {
    const nextMap: Record<string, boolean> = { ...localReadIds };
    for (const id of unreadIds) {
      nextMap[id] = true;
      if (!id.startsWith('appt-notif-')) {
        void markNotificationRead(id);
      }
    }
    setLocalReadIds(nextMap);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            {t.dashboard.notificationsTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.dashboard.notificationsSubtitle}</p>
        </div>
        {unreadIds.length > 0 && (
          <button
            type="button"
            onClick={handleMarkAll}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <CheckCheck className="h-3.5 w-3.5 text-[#006A4E]" />
            <span>{isBn ? 'সবগুলো পঠিত করুন' : 'Mark all as read'}</span>
          </button>
        )}
      </div>

      {/* Category Filter Bar */}
      <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setCategory(tab.key)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#061428] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {isBn ? tab.bn : tab.en}
            </button>
          );
        })}
      </div>

      {combined.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          <Bell className="mx-auto h-7 w-7 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            {t.dashboard.notificationsEmpty}
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-200">
          {combined.map((note) => (
            <li
              key={note.id}
              className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-num font-semibold uppercase text-[#006A4E]">
                    {note.module_key}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{note.category?.replace('_', ' ')}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {note.is_read ? t.dashboard.readStatus : t.dashboard.unreadStatus}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    {new Date(note.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="font-display mt-1 text-base font-semibold text-slate-900">
                  {isBn ? note.title_bn : note.title_en}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {isBn ? note.body_bn : note.body_en}
                </p>
                {note.action_url && note.action_url.startsWith('/') && (
                  <Link
                    to={note.action_url}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] hover:underline"
                  >
                    <span>{isBn ? 'বিস্তারিত দেখুন' : 'View details'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </div>

              {!note.is_read && (
                <button
                  type="button"
                  onClick={() => void handleMarkOne(note)}
                  className="min-h-[38px] rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {t.dashboard.markAsRead}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Honest Email & Push Readiness Notice */}
      <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
        <p className="leading-relaxed">
          <strong className="text-slate-900">
            {isBn ? 'বিজ্ঞপ্তি চ্যানেল অবস্থা:' : 'Notification Channels:'}
          </strong>{' '}
          {isBn
            ? `ইন-অ্যাপ বিজ্ঞপ্তি সক্রিয় রয়েছে। ইমেইল (${sysStatus?.emailProviderConfigured ? 'সক্রিয়' : 'কনফিগার নয়'}) এবং ওয়েব পুশ (${sysStatus?.pushProviderConfigured ? 'সক্রিয়' : 'কনফিগার নয়'}) কেবল সার্ভার প্রোভাইডার কী ও ব্যবহারকারীর অনুমতি সাপেক্ষে সক্রিয় হয়।`
            : `In-app alerts are active. Email (${sysStatus?.emailProviderConfigured ? 'configured' : 'not configured'}) and Web Push (${sysStatus?.pushProviderConfigured ? 'configured' : 'not configured'}) activate only when server provider credentials and user permissions are configured.`}
        </p>
      </div>
    </div>
  );
}
