import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Globe2,
  History,
  LayoutDashboard,
  Lock,
  MapPin,
  Megaphone,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { AdminLocationManager } from '../components/admin/AdminLocationManager';
import {
  appendPreviewAuditLog,
  broadcastNotificationOnServer,
  fetchLiveAdminOverview,
  fetchLiveAdminUsers,
  fetchSystemStatus,
  loadPreviewAuditLogs,
  loadPreviewSiteSettings,
  mutateUserRoleOnServer,
  SAMPLE_ADMIN_USERS,
  savePreviewSiteSettings,
  saveSiteSettingOnServer,
} from '../lib/centralAdminRepo';
import {
  fetchAnnouncements,
  fetchContentReports,
  fetchLocalServices,
  fetchSupportRequestsForModeration,
  moderateRecordStatus,
  resolveContentReport,
  updateSupportRequestStatus,
} from '../lib/ecosystemRepo';
import {
  fetchAllAppointmentsForAdmin,
  fetchDoctorsDirectory,
} from '../lib/doctorKhanaRepo';
import {
  ALL_ASSIGNABLE_ROLES,
  type AdminAuditLogRecord,
  type AdminUserSummary,
  type BanglaverseRole,
  type ModuleSlug,
  type NotificationCategory,
  type SiteSetting,
  type SystemStatusSnapshot,
} from '../types/database';
import type {
  AnnouncementItem,
  ContentReportRecord,
  LocalServiceItem,
  SupportRequestRecord,
} from '../types/ecosystem';
import type { AppointmentRecord, DoctorRecord } from '../types/doctorKhana';

type AdminSection =
  | 'overview'
  | 'locations'
  | 'users'
  | 'modules'
  | 'announcements'
  | 'reports'
  | 'notifications'
  | 'settings'
  | 'audit';

interface PendingConfirm {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => Promise<void> | void;
}

const PAGE_SIZE = 5;

export function AdminDashboardPage() {
  const { language } = useLanguage();
  const { user, session, roles } = useAuth();
  const isBn = language === 'bn';

  const isSuperAdmin = !isSupabaseConfigured || roles.includes('super_admin');
  const isAdminAuthorized =
    !isSupabaseConfigured || roles.includes('admin') || roles.includes('super_admin');
  const accessToken = session?.access_token;

  const [section, setSection] = useState<AdminSection>('overview');
  const [loading, setLoading] = useState(true);
  const [liveServerConnected, setLiveServerConnected] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Core Admin Datasets
  const [sysStatus, setSysStatus] = useState<SystemStatusSnapshot | null>(null);
  const [usersList, setUsersList] = useState<AdminUserSummary[]>(SAMPLE_ADMIN_USERS);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRecord[]>(() => loadPreviewAuditLogs());
  const [siteSettings, setSiteSettings] = useState<SiteSetting[]>(() => loadPreviewSiteSettings());

  // Cross-module operational queues
  const [localServices, setLocalServices] = useState<LocalServiceItem[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequestRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [reports, setReports] = useState<ContentReportRecord[]>([]);
  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);

  // Search / Filter / Pagination States
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | BanglaverseRole>('all');
  const [userPage, setUserPage] = useState(1);
  const [roleDraftByUser, setRoleDraftByUser] = useState<Record<string, BanglaverseRole>>({});

  const [reportFilter, setReportFilter] = useState<'all' | 'open' | 'resolved' | 'dismissed'>('all');
  const [reportSearch, setReportSearch] = useState('');
  const [reportPage, setReportPage] = useState(1);

  const [auditModuleFilter, setAuditModuleFilter] = useState<'all' | 'platform' | ModuleSlug>('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditPage, setAuditPage] = useState(1);

  // Announcement composer
  const [annModule, setAnnModule] = useState<'platform' | 'gramverse' | 'probashi-connect'>('platform');
  const [annPriority, setAnnPriority] = useState<'normal' | 'important' | 'urgent'>('important');
  const [annTitleBn, setAnnTitleBn] = useState('');
  const [annTitleEn, setAnnTitleEn] = useState('');
  const [annBodyBn, setAnnBodyBn] = useState('');
  const [annBodyEn, setAnnBodyEn] = useState('');

  // Notification broadcast composer
  const [notifModule, setNotifModule] = useState<'platform' | ModuleSlug>('platform');
  const [notifCategory, setNotifCategory] = useState<NotificationCategory>('announcement');
  const [notifTitleBn, setNotifTitleBn] = useState('');
  const [notifTitleEn, setNotifTitleEn] = useState('');
  const [notifBodyBn, setNotifBodyBn] = useState('');
  const [notifBodyEn, setNotifBodyEn] = useState('');
  const [notifActionUrl, setNotifActionUrl] = useState('/dashboard/notifications');

  // Settings editor
  const [editingSettingKey, setEditingSettingKey] = useState<string | null>(null);
  const [settingJsonDraft, setSettingJsonDraft] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchSystemStatus(),
      fetchLiveAdminOverview(accessToken),
      fetchLiveAdminUsers(accessToken),
      fetchLocalServices(true),
      fetchSupportRequestsForModeration(),
      fetchAnnouncements(true),
      fetchContentReports(),
      fetchDoctorsDirectory(),
      fetchAllAppointmentsForAdmin(),
    ]).then(
      ([
        statusSnap,
        overviewRes,
        usersRes,
        svcRes,
        supRes,
        annRes,
        repRes,
        docRes,
        apptRes,
      ]) => {
        if (!active) return;
        setSysStatus(statusSnap);
        setLiveServerConnected(overviewRes.live);
        if (overviewRes.live && overviewRes.auditLogs) {
          setAuditLogs(overviewRes.auditLogs);
        }
        setUsersList(usersRes.users);
        setLocalServices(svcRes.data);
        setSupportRequests(supRes.data);
        setAnnouncements(annRes.data);
        setReports(repRes.data);
        setDoctors(docRes.doctors);
        setAppointments(apptRes);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [accessToken]);

  const recordAudit = (entry: Omit<AdminAuditLogRecord, 'id' | 'created_at'>) => {
    const next = appendPreviewAuditLog(entry);
    setAuditLogs((prev) => (liveServerConnected ? [next[0], ...prev] : next));
  };

  const runConfirmedAction = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.onConfirm();
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  // Metrics summary
  const pendingApprovalsCount = useMemo(() => {
    const pendingSvc = localServices.filter((s) => s.moderationStatus === 'pending').length;
    const pendingAppts = appointments.filter((a) => a.status === 'pending_confirmation').length;
    const unverifiedDocs = doctors.filter((d) => d.verification_status !== 'verified').length;
    const openSupport = supportRequests.filter((r) => r.status === 'open').length;
    return pendingSvc + pendingAppts + unverifiedDocs + openSupport;
  }, [localServices, appointments, doctors, supportRequests]);

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'open').length,
    [reports],
  );

  // Filtered & paginated Users
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      if (userRoleFilter !== 'all' && !u.roles.includes(userRoleFilter)) return false;
      if (!q) return true;
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.display_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.district.toLowerCase().includes(q)
      );
    });
  }, [usersList, userSearch, userRoleFilter]);

  const userTotalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pagedUsers = filteredUsers.slice((userPage - 1) * PAGE_SIZE, userPage * PAGE_SIZE);

  // Filtered & paginated Reports
  const filteredReports = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    return reports.filter((r) => {
      if (reportFilter !== 'all' && r.status !== reportFilter) return false;
      if (!q) return true;
      return (
        r.target_title.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q) ||
        r.details.toLowerCase().includes(q)
      );
    });
  }, [reports, reportFilter, reportSearch]);

  const reportTotalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const pagedReports = filteredReports.slice((reportPage - 1) * PAGE_SIZE, reportPage * PAGE_SIZE);

  // Filtered & paginated Audit Logs
  const filteredAudits = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (auditModuleFilter !== 'all' && log.module_key !== auditModuleFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.actor_email.toLowerCase().includes(q) ||
        log.target_label.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditModuleFilter, auditSearch]);

  const auditTotalPages = Math.max(1, Math.ceil(filteredAudits.length / PAGE_SIZE));
  const pagedAudits = filteredAudits.slice((auditPage - 1) * PAGE_SIZE, auditPage * PAGE_SIZE);

  // Role grant / revoke handler
  const requestRoleMutation = (
    targetUser: AdminUserSummary,
    role: BanglaverseRole,
    operation: 'grant' | 'revoke',
  ) => {
    if ((role === 'admin' || role === 'super_admin') && !isSuperAdmin) {
      setBanner({
        type: 'err',
        text: isBn
          ? 'কেবল সুপার অ্যাডমিন "admin" বা "super_admin" ভূমিকা প্রদান বা প্রত্যাহার করতে পারবেন।'
          : 'Only a Super Admin can grant or revoke Admin or Super Admin roles.',
      });
      return;
    }

    setConfirmState({
      title:
        operation === 'grant'
          ? isBn
            ? `"${role}" ভূমিকা প্রদান নিশ্চিত করুন`
            : `Confirm granting "${role}" role`
          : isBn
          ? `"${role}" ভূমিকা প্রত্যাহার নিশ্চিত করুন`
          : `Confirm revoking "${role}" role`,
      description: isBn
        ? `${targetUser.full_name} অ্যাকাউন্টের জন্য "${role}" অনুমতি পরিবর্তন করা হবে এবং এটি অডিট লগে সংরক্ষিত থাকবে।`
        : `This will ${operation} the "${role}" role for ${targetUser.full_name} and record an immutable audit log entry.`,
      confirmLabel: operation === 'grant' ? (isBn ? 'ভূমিকা প্রদান' : 'Grant Role') : isBn ? 'প্রত্যাহার করুন' : 'Revoke Role',
      tone: operation === 'revoke' || role === 'super_admin' ? 'danger' : 'primary',
      onConfirm: async () => {
        const res = await mutateUserRoleOnServer({
          accessToken,
          userId: targetUser.id,
          role,
          operation,
          targetLabel: targetUser.full_name,
        });

        if (res.error) {
          setBanner({ type: 'err', text: res.error });
          return;
        }

        setUsersList((prev) =>
          prev.map((u) => {
            if (u.id !== targetUser.id) return u;
            const nextRoles =
              operation === 'grant'
                ? Array.from(new Set([...u.roles, role]))
                : u.roles.filter((r) => r !== role);
            return { ...u, roles: nextRoles.length > 0 ? nextRoles : ['citizen'] };
          }),
        );

        recordAudit({
          actor_user_id: user?.id || null,
          actor_email: user?.email || 'admin-preview@banglaverse.example',
          action: operation === 'grant' ? `role.granted:${role}` : `role.revoked:${role}`,
          target_type: 'user_roles',
          target_id: targetUser.id,
          target_label: targetUser.full_name,
          module_key: 'platform',
        });

        setBanner({
          type: 'ok',
          text: res.persistedToServer
            ? isBn
              ? 'সার্ভারে ভূমিকা হালনাগাদ ও অডিট লগ সংরক্ষিত হয়েছে।'
              : 'User role updated on server and recorded in audit logs.'
            : isBn
            ? 'অ্যাডমিন প্রিভিউ মোডে ভূমিকা হালনাগাদ হয়েছে (Supabase সংযুক্ত হলে সার্ভারে স্থায়ী হবে)।'
            : 'Role updated in Admin Preview mode (persists server-side when Supabase service credentials are configured).',
        });
      },
    });
  };

  // Service moderation handler
  const handleModerateService = (svc: LocalServiceItem, status: 'approved' | 'rejected') => {
    setConfirmState({
      title:
        status === 'approved'
          ? isBn
            ? 'সেবা অনুমোদন নিশ্চিত করুন'
            : 'Approve Local Service Listing'
          : isBn
          ? 'সেবা প্রত্যাখ্যান নিশ্চিত করুন'
          : 'Reject Local Service Listing',
      description: `${isBn ? svc.name.bn : svc.name.en} (${svc.providerName})`,
      confirmLabel: status === 'approved' ? (isBn ? 'অনুমোদন' : 'Approve') : isBn ? 'প্রত্যাখ্যান' : 'Reject',
      tone: status === 'rejected' ? 'danger' : 'primary',
      onConfirm: async () => {
        await moderateRecordStatus('local_services', svc.id, status, user?.id || 'preview-admin');
        setLocalServices((prev) =>
          prev.map((item) => (item.id === svc.id ? { ...item, moderationStatus: status } : item)),
        );
        recordAudit({
          actor_user_id: user?.id || null,
          actor_email: user?.email || 'admin-preview@banglaverse.example',
          action: `local_service.${status}`,
          target_type: 'local_services',
          target_id: svc.id,
          target_label: svc.name.en,
          module_key: 'gramverse',
        });
        setBanner({
          type: 'ok',
          text: isBn ? 'তালিকার অবস্থা হালনাগাদ করা হয়েছে।' : `Listing marked as ${status}.`,
        });
      },
    });
  };

  // Report resolution handler
  const handleReportDecision = (rep: ContentReportRecord, status: 'resolved' | 'dismissed') => {
    setConfirmState({
      title:
        status === 'resolved'
          ? isBn
            ? 'রিপোর্ট সমাধান নিশ্চিত করুন'
            : 'Resolve Content Report'
          : isBn
          ? 'রিপোর্ট খারিজ নিশ্চিত করুন'
          : 'Dismiss Content Report',
      description: `${rep.target_title} — ${rep.reason}`,
      confirmLabel: status === 'resolved' ? (isBn ? 'সমাধান করুন' : 'Resolve') : isBn ? 'খারিজ করুন' : 'Dismiss',
      tone: status === 'dismissed' ? 'danger' : 'primary',
      onConfirm: async () => {
        await resolveContentReport(rep.id, status, user?.id || 'preview-admin');
        setReports((prev) =>
          prev.map((item) => (item.id === rep.id ? { ...item, status } : item)),
        );
        recordAudit({
          actor_user_id: user?.id || null,
          actor_email: user?.email || 'admin-preview@banglaverse.example',
          action: `content_report.${status}`,
          target_type: 'content_reports',
          target_id: rep.id,
          target_label: rep.target_title,
          module_key: 'platform',
        });
        setBanner({
          type: 'ok',
          text: isBn ? 'রিপোর্ট হালনাগাদ ও লগ করা হয়েছে।' : `Report marked as ${status}.`,
        });
      },
    });
  };

  // Announcement creation
  const handlePublishAnnouncement = (e: FormEvent) => {
    e.preventDefault();
    if (!annTitleBn.trim() || !annTitleEn.trim() || !annBodyBn.trim() || !annBodyEn.trim()) {
      setBanner({
        type: 'err',
        text: isBn
          ? 'বাংলা এবং ইংরেজি উভয় ভাষায় শিরোনাম ও বিবরণ লিখুন।'
          : 'Please enter both Bengali and English titles and body copy.',
      });
      return;
    }

    const newAnn: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      moduleKey: annModule,
      priority: annPriority,
      title: { bn: annTitleBn.trim(), en: annTitleEn.trim() },
      body: { bn: annBodyBn.trim(), en: annBodyEn.trim() },
      isSample: !liveServerConnected,
      moderationStatus: 'approved',
      createdAt: new Date().toISOString(),
    };
    setAnnouncements((prev) => [newAnn, ...prev]);
    recordAudit({
      actor_user_id: user?.id || null,
      actor_email: user?.email || 'admin-preview@banglaverse.example',
      action: 'announcement.published',
      target_type: 'announcements',
      target_id: newAnn.id,
      target_label: newAnn.title.en,
      module_key: annModule,
    });
    setAnnTitleBn('');
    setAnnTitleEn('');
    setAnnBodyBn('');
    setAnnBodyEn('');
    setBanner({
      type: 'ok',
      text: isBn ? 'নতুন ঘোষণা প্রকাশিত হয়েছে।' : 'Announcement published and logged.',
    });
  };

  // Notification broadcast
  const handleBroadcastSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!notifTitleBn.trim() || !notifTitleEn.trim() || !notifBodyBn.trim() || !notifBodyEn.trim()) {
      setBanner({
        type: 'err',
        text: isBn
          ? 'বাংলা ও ইংরেজি শিরোনাম এবং বার্তা আবশ্যক।'
          : 'Bilingual title and message body are required.',
      });
      return;
    }

    setConfirmState({
      title: isBn ? 'ইন-অ্যাপ বিজ্ঞপ্তি পাঠানো নিশ্চিত করুন' : 'Confirm In-App Notification Broadcast',
      description: isBn
        ? `"${notifTitleBn.trim()}" শিরোনামের বিজ্ঞপ্তি নিবন্ধিত ব্যবহারকারীদের ইন-অ্যাপ ইনবক্সে পাঠানো হবে।`
        : `This will send "${notifTitleEn.trim()}" to registered users' in-app notification feeds.`,
      confirmLabel: isBn ? 'বিজ্ঞপ্তি পাঠান' : 'Send Broadcast',
      tone: 'primary',
      onConfirm: async () => {
        const res = await broadcastNotificationOnServer({
          accessToken,
          module_key: notifModule,
          category: notifCategory,
          title_bn: notifTitleBn.trim(),
          title_en: notifTitleEn.trim(),
          body_bn: notifBodyBn.trim(),
          body_en: notifBodyEn.trim(),
          action_url: notifActionUrl.trim() || '/dashboard/notifications',
        });

        if (res.error) {
          setBanner({ type: 'err', text: res.error });
          return;
        }

        recordAudit({
          actor_user_id: user?.id || null,
          actor_email: user?.email || 'admin-preview@banglaverse.example',
          action: 'notifications.broadcast',
          target_type: 'notifications',
          target_id: notifModule,
          target_label: notifTitleEn.trim(),
          module_key: notifModule,
        });

        setNotifTitleBn('');
        setNotifTitleEn('');
        setNotifBodyBn('');
        setNotifBodyEn('');
        setBanner({
          type: 'ok',
          text: res.persistedToServer
            ? isBn
              ? `${res.sentCount ?? 0} জন ব্যবহারকারীর কাছে বিজ্ঞপ্তি পাঠানো হয়েছে।`
              : `Broadcast delivered to ${res.sentCount ?? 0} registered user(s).`
            : isBn
            ? 'অ্যাডমিন প্রিভিউ মোডে বিজ্ঞপ্তি অডিট লগে নথিভুক্ত হয়েছে (Supabase সার্ভার কী কনফিগার হলে সরাসরি বিতরণ হবে)।'
            : 'Recorded in preview audit log (delivers live to Supabase users once server admin key is configured).',
        });
      },
    });
  };

  // Site settings save
  const handleSaveSetting = (setting: SiteSetting) => {
    let parsedValue: Record<string, unknown>;
    try {
      const parsed = JSON.parse(settingJsonDraft);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Must be JSON object');
      }
      parsedValue = parsed as Record<string, unknown>;
    } catch {
      setBanner({
        type: 'err',
        text: isBn
          ? 'সঠিক JSON অবজেক্ট ফরম্যাট লিখুন।'
          : 'Please enter a valid JSON object before saving.',
      });
      return;
    }

    const updatedSetting: SiteSetting = {
      ...setting,
      value: parsedValue,
      updated_at: new Date().toISOString(),
    };

    setConfirmState({
      title: isBn ? `"${setting.key}" সেটিং সংরক্ষণ নিশ্চিত করুন` : `Save "${setting.key}" setting`,
      description: isBn
        ? 'এই পরিবর্তন প্ল্যাটফর্ম কনফিগারেশন হালনাগাদ করবে এবং অডিট লগে সংরক্ষিত হবে।'
        : 'This updates the site_settings record and writes an immutable audit log entry.',
      confirmLabel: isBn ? 'সংরক্ষণ করুন' : 'Save Setting',
      tone: 'primary',
      onConfirm: async () => {
        const res = await saveSiteSettingOnServer({
          accessToken,
          setting: updatedSetting,
        });
        if (res.error) {
          setBanner({ type: 'err', text: res.error });
          return;
        }
        const nextList = siteSettings.map((s) => (s.key === setting.key ? updatedSetting : s));
        setSiteSettings(nextList);
        savePreviewSiteSettings(nextList);
        setEditingSettingKey(null);
        recordAudit({
          actor_user_id: user?.id || null,
          actor_email: user?.email || 'admin-preview@banglaverse.example',
          action: 'site_settings.updated',
          target_type: 'site_settings',
          target_id: setting.key,
          target_label: setting.key,
          module_key: 'platform',
        });
        setBanner({
          type: 'ok',
          text: res.persistedToServer
            ? isBn
              ? 'সাইট সেটিং সার্ভারে সংরক্ষিত হয়েছে।'
              : 'Site setting saved to Supabase.'
            : isBn
            ? 'সাইট সেটিং প্রিভিউ মোডে সংরক্ষিত হয়েছে।'
            : 'Site setting saved in Admin Preview mode.',
        });
      },
    });
  };

  if (!isAdminAuthorized) {
    return (
      <div className="min-h-[calc(100vh-140px)] bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[#061428]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-4 text-xl font-bold text-slate-900">
            {isBn ? 'অ্যাডমিন অনুমোদন আবশ্যক' : 'Administrator Authorization Required'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {isBn
              ? 'BANGLAVERSE সেন্ট্রাল অ্যাডমিন কনসোল কেবল অনুমোদিত Admin এবং Super Admin অ্যাকাউন্টের জন্য সংরক্ষিত। সাধারণ ব্যবহারকারীরা নিজেরাই অ্যাডমিন ভূমিকা নিতে পারবেন না।'
              : 'The BANGLAVERSE Central Admin Console is restricted to verified Admin and Super Admin accounts. Privileged roles cannot be self-assigned.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/dashboard"
              className="rounded-md bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
            >
              {isBn ? 'ড্যাশবোর্ডে ফিরুন' : 'Return to Dashboard'}
            </Link>
            <Link
              to="/"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {isBn ? 'হোমপেজ' : 'Homepage'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems: Array<{
    key: AdminSection;
    bn: string;
    en: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { key: 'overview', bn: 'ওভারভিউ', en: 'Overview', icon: LayoutDashboard },
    { key: 'locations', bn: 'অবস্থান ব্যবস্থাপনা', en: 'Location Management', icon: MapPin },
    { key: 'users', bn: 'ব্যবহারকারী ও ভূমিকা', en: 'Users & Roles', icon: Users, count: usersList.length },
    { key: 'modules', bn: 'চারটি মডিউল', en: 'Module Controls', icon: Activity },
    { key: 'announcements', bn: 'ঘোষণা ও কন্টেন্ট', en: 'Announcements', icon: Megaphone, count: announcements.length },
    { key: 'reports', bn: 'রিপোর্ট মডারেশন', en: 'Content Reports', icon: Flag, count: openReportsCount },
    { key: 'notifications', bn: 'বিজ্ঞপ্তি ব্রডকাস্ট', en: 'Notifications', icon: Bell },
    { key: 'settings', bn: 'সাইট সেটিংস', en: 'Site Settings', icon: Settings },
    { key: 'audit', bn: 'অডিট লগ', en: 'Audit Logs', icon: History, count: auditLogs.length },
  ];

  const activeSectionMeta = sidebarItems.find((i) => i.key === section) || sidebarItems[0];

  return (
    <div className="min-h-[calc(100vh-140px)] bg-slate-50">
      {/* Contextual Top Admin Bar */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link to="/dashboard" className="hover:text-slate-900">
              {isBn ? 'ড্যাশবোর্ড' : 'Dashboard'}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-slate-900">
              {isBn ? 'সেন্ট্রাল অ্যাডমিন' : 'Central Admin'}
            </span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#006A4E]">
              {isBn ? activeSectionMeta.bn : activeSectionMeta.en}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-600">
              {liveServerConnected
                ? isBn
                  ? 'সার্ভার-যাচাইকৃত অ্যাডমিন সেশন'
                  : 'Server-Verified Admin Session'
                : isBn
                ? 'অ্যাডমিন সেটআপ প্রিভিউ মোড'
                : 'Admin Setup Preview Mode'}
            </span>
            <Link
              to="/dashboard"
              className="inline-flex min-h-[36px] items-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {isBn ? 'ইউজার ড্যাশবোর্ড' : 'User Dashboard'}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* 240px Enterprise Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-[#061428] p-3 text-slate-200">
            <div className="border-b border-white/10 px-2 pb-3 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#06B6D4]">
                BANGLAVERSE
              </p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {isBn ? 'সেন্ট্রাল অ্যাডমিন' : 'Central Admin'}
              </p>
            </div>
            <nav
              aria-label="Central Admin Navigation"
              className="mt-3 flex gap-1.5 overflow-x-auto lg:flex-col"
            >
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSection(item.key)}
                    className={`flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#006A4E] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{isBn ? item.bn : item.en}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="font-mono-num text-[11px] opacity-85">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Viewport */}
        <div className="space-y-6 lg:col-span-9 xl:col-span-10">
          {/* Honest Setup Preview Notice when Supabase is not configured */}
          {!liveServerConnected && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">
                  {isBn
                    ? 'অ্যাডমিন সেটআপ প্রিভিউ মোড (Supabase সার্ভার সংযুক্ত নয়)'
                    : 'Admin Setup Preview Mode (Live Supabase Admin Not Configured)'}
                </p>
                <p className="mt-0.5 text-amber-900">
                  {isBn
                    ? 'নিচের ব্যবহারকারী ও ডেটা নমুনা হিসেবে প্রদর্শিত হচ্ছে। প্রকৃত সার্ভার-ভিত্তিক ভূমিকা নিয়ন্ত্রণ ও ডেটাবেস অডিট লগিং চালু করতে .env-এ VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, SUPABASE_URL এবং SUPABASE_SERVICE_ROLE_KEY কনফিগার করুন।'
                    : 'Sample users and preview queues are shown locally. Configure VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, SUPABASE_URL, and server-only SUPABASE_SERVICE_ROLE_KEY to activate live JWT-verified RBAC and PostgreSQL audit logs.'}
                </p>
              </div>
            </div>
          )}

          {banner && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs ${
                banner.type === 'ok'
                  ? 'border-[#006A4E]/30 bg-[#006A4E]/5 text-slate-900'
                  : 'border-[#F42A41]/30 bg-[#F42A41]/5 text-[#991b1b]'
              }`}
            >
              <span>{banner.text}</span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                className="font-semibold text-slate-700 hover:underline"
              >
                {isBn ? 'বন্ধ করুন' : 'Dismiss'}
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              {isBn ? 'সেন্ট্রাল অ্যাডমিন তথ্য লোড হচ্ছে...' : 'Loading central admin workspace...'}
            </div>
          ) : section === 'locations' ? (
            <AdminLocationManager
              accessToken={accessToken}
              liveServerConnected={liveServerConnected}
              onNotify={(type, text) => setBanner({ type, text })}
            />
          ) : section === 'overview' ? (
            <div className="space-y-6">
              {/* Top KPI Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {isBn ? 'মোট ব্যবহারকারী' : 'Total Users'}
                  </p>
                  <p className="font-mono-num mt-2 text-3xl font-bold text-slate-900">
                    {usersList.length}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {liveServerConnected
                      ? isBn
                        ? 'Supabase নিবন্ধিত প্রোফাইল'
                        : 'Live Supabase profiles'
                      : isBn
                      ? '১০-ভূমিকা প্রিভিউ নমুনা'
                      : '10-role preview sample'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {isBn ? 'অপেক্ষমাণ অনুমোদন' : 'Pending Approvals'}
                  </p>
                  <p className="font-mono-num mt-2 text-3xl font-bold text-amber-700">
                    {pendingApprovalsCount}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {isBn
                      ? 'সেবা, ডাক্তার যাচাই ও অ্যাপয়েন্টমেন্ট'
                      : 'Services, doctor verifications & appointments'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {isBn ? 'খোলা রিপোর্ট' : 'Reported Content'}
                  </p>
                  <p className="font-mono-num mt-2 text-3xl font-bold text-[#F42A41]">
                    {openReportsCount}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {isBn ? 'পর্যালোচনার জন্য অপেক্ষমাণ' : 'Awaiting moderator resolution'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {isBn ? 'সক্রিয় মডিউল' : 'Active Modules'}
                  </p>
                  <p className="font-mono-num mt-2 text-3xl font-bold text-[#006A4E]">4 / 4</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    GRAMVERSE · Probashi · Porashona · Doctor Khana
                  </p>
                </div>
              </div>

              {/* Module Activity + Honest System Status */}
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-7">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {isBn ? 'মডিউলভিত্তিক কার্যক্রম সারসংক্ষেপ' : 'Module Activity Summary'}
                  </h2>
                  <div className="mt-4 divide-y divide-slate-100">
                    {[
                      {
                        icon: Building2,
                        name: 'GRAMVERSE',
                        stat: `${localServices.length} ${isBn ? 'টি স্থানীয় সেবা' : 'local services'}`,
                        to: '/modules/gramverse',
                      },
                      {
                        icon: Globe2,
                        name: 'Probashi Connect',
                        stat: `${supportRequests.length} ${isBn ? 'টি পরিবার/সহায়তা অনুরোধ' : 'family/support requests'}`,
                        to: '/modules/probashi-connect',
                      },
                      {
                        icon: BookOpen,
                        name: 'PORASHONA 360',
                        stat: isBn
                          ? '১ম–৮ম শ্রেণি ক্যাটালগ · এআই টিউটর ও সুরক্ষিত কুইজ'
                          : 'Class 1–8 catalog · AI Tutor & graded quizzes',
                        to: '/modules/porashona-360/admin',
                      },
                      {
                        icon: Stethoscope,
                        name: 'Digital Doctor Khana',
                        stat: `${doctors.length} ${isBn ? 'চিকিৎসক' : 'doctors'} · ${appointments.length} ${isBn ? 'অ্যাপয়েন্টমেন্ট অনুরোধ' : 'appointment requests'}`,
                        to: '/modules/digital-doctor-khana/admin',
                      },
                    ].map((row) => {
                      const Icon = row.icon;
                      return (
                        <div
                          key={row.name}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[#006A4E]">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{row.name}</p>
                              <p className="text-xs text-slate-500 tabular-nums">{row.stat}</p>
                            </div>
                          </div>
                          <Link
                            to={row.to}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] hover:underline"
                          >
                            <span>{isBn ? 'পরিচালনা' : 'Manage'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Honest Real-Time System Configuration Status */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-5">
                  <div className="flex items-center gap-2">
                    <Server className="h-4 w-4 text-[#006A4E]" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {isBn ? 'সিস্টেম কনফিগারেশন অবস্থা' : 'Real System Status'}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {isBn
                      ? 'সার্ভার /api/system/status থেকে সরাসরি প্রাপ্ত প্রকৃত তথ্য'
                      : 'Verified directly from server runtime without exposing secret values'}
                  </p>

                  <dl className="mt-4 space-y-2.5 text-xs">
                    {[
                      {
                        label: isBn ? 'এক্সপ্রেস এপিআই সার্ভার' : 'Express API Server',
                        ok: Boolean(sysStatus?.serverHealthy),
                        yes: isBn ? 'সচল' : 'Operational',
                        no: isBn ? 'সংযোগ বিচ্ছিন্ন' : 'Unreachable',
                      },
                      {
                        label: isBn ? 'Gemini AI সার্ভার কী' : 'Gemini AI Server Key',
                        ok: Boolean(sysStatus?.geminiAiConfigured),
                        yes: `${isBn ? 'কনফিগারকৃত' : 'Configured'} (${sysStatus?.geminiModel || ''})`,
                        no: isBn ? 'কনফিগার করা হয়নি' : 'Not Configured',
                      },
                      {
                        label: isBn ? 'Supabase পাবলিক ক্লায়েন্ট' : 'Supabase Public Client',
                        ok: Boolean(sysStatus?.supabaseClientConfigured),
                        yes: isBn ? 'সংযুক্ত' : 'Configured',
                        no: isBn ? 'প্রিভিউ মোড' : 'Not Configured',
                      },
                      {
                        label: isBn ? 'Supabase সার্ভার অ্যাডমিন কী' : 'Supabase Server Admin Key',
                        ok: Boolean(sysStatus?.supabaseAdminConfigured),
                        yes: isBn ? 'সক্রিয়' : 'Configured',
                        no: isBn ? 'কনফিগার করা হয়নি' : 'Not Configured',
                      },
                      {
                        label: isBn ? 'ইমেইল ও পুশ প্রোভাইডার' : 'Email / Push Providers',
                        ok: Boolean(
                          sysStatus?.emailProviderConfigured || sysStatus?.pushProviderConfigured,
                        ),
                        yes: isBn ? 'সক্রিয়' : 'Configured',
                        no: isBn ? 'শুধু ইন-অ্যাপ সক্রিয়' : 'In-App Only (Optional)',
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
                      >
                        <dt className="text-slate-600">{item.label}</dt>
                        <dd
                          className={`font-semibold ${
                            item.ok ? 'text-[#006A4E]' : 'text-amber-700'
                          }`}
                        >
                          {item.ok ? item.yes : item.no}
                        </dd>
                      </div>
                    ))}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <dt className="text-slate-600">
                        {isBn ? 'এআই রেট লিমিট' : 'AI Tutor Rate Limit'}
                      </dt>
                      <dd className="font-mono-num font-semibold text-slate-900">
                        {sysStatus?.aiRateLimitPerMinute ?? 15} req/min
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Recent Audit Activity */}
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {isBn ? 'সাম্প্রতিক অ্যাডমিন কার্যক্রম' : 'Recent Admin Activity'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection('audit')}
                    className="text-xs font-semibold text-[#006A4E] hover:underline"
                  >
                    {isBn ? 'সম্পূর্ণ অডিট লগ দেখুন' : 'View full audit log'}
                  </button>
                </div>
                {auditLogs.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    {isBn
                      ? 'এখনও কোনো প্রশাসনিক পরিবর্তন রেকর্ড হয়নি। ভূমিকা পরিবর্তন, অনুমোদন বা সেটিং আপডেট করলে তা এখানে প্রদর্শিত হবে।'
                      : 'No admin actions recorded yet. Role updates, listing approvals, and setting changes are logged here automatically.'}
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100 text-xs">
                    {auditLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <span className="font-mono-num font-semibold text-slate-900">
                            {log.action}
                          </span>{' '}
                          <span className="text-slate-500">·</span>{' '}
                          <span className="text-slate-700">{log.target_label}</span>
                        </div>
                        <span className="font-mono-num text-[11px] text-slate-500">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : section === 'users' ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="font-display text-lg font-bold text-slate-900">
                    {isBn
                      ? 'ব্যবহারকারী ও ১০-ভূমিকা ভিত্তিক অনুমতি ব্যবস্থাপনা'
                      : 'Users & 10-Role Access Control (RBAC)'}
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    {isBn
                      ? 'অতিথি (Guest) ব্যতীত সকল নিবন্ধিত ভূমিকা এখান থেকে সার্ভার-যাচাইকৃত নিয়মে পরিচালনা করা যায়। কেবল সুপার অ্যাডমিন "admin" বা "super_admin" ভূমিকা দিতে পারবেন।'
                      : 'Manage all registered ecosystem roles with server-side enforcement. Only Super Admins can grant or revoke Admin and Super Admin privileges.'}
                  </p>
                </div>
              </div>

              {/* Search & Role Filter */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => {
                      setUserSearch(e.target.value);
                      setUserPage(1);
                    }}
                    placeholder={isBn ? 'নাম, ইমেইল বা জেলা খুঁজুন...' : 'Search by name, email, or district...'}
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-[#006A4E] focus:outline-none"
                  />
                </div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => {
                    setUserRoleFilter(e.target.value as 'all' | BanglaverseRole);
                    setUserPage(1);
                  }}
                  aria-label="Filter by role"
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#006A4E] focus:outline-none"
                >
                  <option value="all">{isBn ? 'সকল ভূমিকা' : 'All Roles'}</option>
                  {ALL_ASSIGNABLE_ROLES.map((r) => (
                    <option key={r.key} value={r.key}>
                      {isBn ? r.bn : r.en} ({r.key})
                    </option>
                  ))}
                </select>
              </div>

              {/* Users Table */}
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 pr-4">{isBn ? 'ব্যবহারকারী' : 'User'}</th>
                      <th className="py-2.5 pr-4">{isBn ? 'জেলা' : 'District'}</th>
                      <th className="py-2.5 pr-4">{isBn ? 'বর্তমান ভূমিকা' : 'Assigned Roles'}</th>
                      <th className="py-2.5 text-right">{isBn ? 'ভূমিকা যুক্ত করুন' : 'Assign Role'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedUsers.map((u) => {
                      const draftRole = roleDraftByUser[u.id] || 'moderator';
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-slate-900">{u.full_name || u.display_name}</p>
                            <p className="text-[11px] text-slate-500">
                              {u.email || u.id} {u.is_sample ? (isBn ? '· নমুনা' : '· Sample') : ''}
                            </p>
                          </td>
                          <td className="py-3 pr-4 text-slate-600">{u.district || '—'}</td>
                          <td className="py-3 pr-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {u.roles.map((r) => (
                                <span
                                  key={r}
                                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono-num text-[11px] text-slate-700"
                                >
                                  <span>{r}</span>
                                  {r !== 'citizen' && (
                                    <button
                                      type="button"
                                      onClick={() => requestRoleMutation(u, r, 'revoke')}
                                      title={`Revoke ${r}`}
                                      className="ml-0.5 text-slate-400 hover:text-[#F42A41]"
                                    >
                                      ×
                                    </button>
                                  )}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <select
                                value={draftRole}
                                onChange={(e) =>
                                  setRoleDraftByUser((prev) => ({
                                    ...prev,
                                    [u.id]: e.target.value as BanglaverseRole,
                                  }))
                                }
                                aria-label={`Select role for ${u.full_name}`}
                                className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px]"
                              >
                                {ALL_ASSIGNABLE_ROLES.map((r) => (
                                  <option key={r.key} value={r.key}>
                                    {r.key}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => requestRoleMutation(u, draftRole, 'grant')}
                                className="rounded bg-[#006A4E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#00553e] whitespace-nowrap"
                              >
                                {isBn ? 'যুক্ত' : 'Grant'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600 tabular-nums">
                <span>
                  {isBn
                    ? `পৃষ্ঠা ${userPage} / ${userTotalPages} (মোট ${filteredUsers.length} জন)`
                    : `Page ${userPage} of ${userTotalPages} (${filteredUsers.length} users)`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={userPage <= 1}
                    onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>{isBn ? 'আগে' : 'Prev'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={userPage >= userTotalPages}
                    onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                  >
                    <span>{isBn ? 'পরে' : 'Next'}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : section === 'modules' ? (
            <div className="space-y-6">
              {/* GRAMVERSE Local Services Queue */}
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    GRAMVERSE — {isBn ? 'স্থানীয় সেবা অনুমোদন' : 'Local Service Listings'}
                  </h2>
                  <Link
                    to="/modules/gramverse"
                    className="text-xs font-semibold text-[#006A4E] hover:underline"
                  >
                    {isBn ? 'গ্রামভার্স খুলুন' : 'Open GRAMVERSE'}
                  </Link>
                </div>
                <div className="mt-4 divide-y divide-slate-100">
                  {localServices.slice(0, 6).map((svc) => (
                    <div
                      key={svc.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {isBn ? svc.name.bn : svc.name.en}
                        </p>
                        <p className="text-slate-500">
                          {svc.providerName} · {isBn ? svc.locationPath.bn : svc.locationPath.en} ·{' '}
                          <strong className="text-slate-700">{svc.moderationStatus}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleModerateService(svc, 'approved')}
                          className="rounded bg-[#006A4E] px-2.5 py-1 font-semibold text-white hover:bg-[#00553e]"
                        >
                          {isBn ? 'অনুমোদন' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModerateService(svc, 'rejected')}
                          className="rounded border border-slate-300 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {isBn ? 'প্রত্যাখ্যান' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Probashi Connect Support Requests */}
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Probashi Connect — {isBn ? 'পরিবার ও সহায়তা অনুরোধ' : 'Family & Support Requests'}
                  </h2>
                  <Link
                    to="/modules/probashi-connect"
                    className="text-xs font-semibold text-[#006A4E] hover:underline"
                  >
                    {isBn ? 'প্রবাসী কানেক্ট খুলুন' : 'Open Probashi Connect'}
                  </Link>
                </div>
                {supportRequests.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    {isBn ? 'বর্তমানে কোনো খোলা সহায়তা অনুরোধ নেই।' : 'No support requests logged yet.'}
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100">
                    {supportRequests.slice(0, 5).map((req) => (
                      <div
                        key={req.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {req.requester_name} · {req.request_type}
                          </p>
                          <p className="text-slate-500">
                            {req.country_code.toUpperCase()} → {req.home_district} · {req.status}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateSupportRequestStatus(
                              req.id,
                              'resolved',
                              user?.id || 'preview-admin',
                            );
                            setSupportRequests((prev) =>
                              prev.map((item) =>
                                item.id === req.id ? { ...item, status: 'resolved' } : item,
                              ),
                            );
                            recordAudit({
                              actor_user_id: user?.id || null,
                              actor_email: user?.email || 'admin-preview@banglaverse.example',
                              action: 'support_request.resolved',
                              target_type: 'support_requests',
                              target_id: req.id,
                              target_label: req.requester_name,
                              module_key: 'probashi-connect',
                            });
                          }}
                          className="rounded bg-[#006A4E] px-2.5 py-1 font-semibold text-white hover:bg-[#00553e]"
                        >
                          {isBn ? 'সমাধান চিহ্নিত করুন' : 'Mark Resolved'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* PORASHONA 360 & Digital Doctor Khana Deep Portals */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    PORASHONA 360 — {isBn ? 'শিক্ষা সিএমএস' : 'Education Admin CMS'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {isBn
                      ? 'শ্রেণি, বিষয়, অধ্যায়, পাঠ, প্রশ্নব্যাংক এবং শিক্ষক/শিক্ষার্থী প্রোফাইল পরিচালনা করুন।'
                      : 'Manage classes, subjects, chapters, lessons, protected question banks, teachers, and students.'}
                  </p>
                  <Link
                    to="/modules/porashona-360/admin"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#006A4E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
                  >
                    <span>{isBn ? 'শিক্ষা অ্যাডমিন খুলুন' : 'Open Education Admin'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Digital Doctor Khana — {isBn ? 'হেলথকেয়ার যাচাইকরণ' : 'Healthcare Verification'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {isBn
                      ? 'চিকিৎসকদের সনদ যাচাই, হাসপাতাল তালিকা, অ্যাপয়েন্টমেন্ট নিশ্চিতকরণ ও স্বাস্থ্য নিবন্ধ মডারেশন করুন।'
                      : 'Verify doctor credentials, approve facility listings, confirm appointments, and moderate health articles.'}
                  </p>
                  <Link
                    to="/modules/digital-doctor-khana/admin"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#006A4E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
                  >
                    <span>{isBn ? 'হেলথকেয়ার অ্যাডমিন খুলুন' : 'Open Healthcare Admin'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : section === 'announcements' ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handlePublishAnnouncement}
                className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
              >
                <h1 className="font-display text-base font-bold text-slate-900">
                  {isBn ? 'নতুন ঘোষণা প্রকাশ করুন' : 'Publish Announcement'}
                </h1>
                <div className="mt-4 space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700">
                        {isBn ? 'মডিউল' : 'Module'}
                      </label>
                      <select
                        value={annModule}
                        onChange={(e) =>
                          setAnnModule(
                            e.target.value as 'platform' | 'gramverse' | 'probashi-connect',
                          )
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2"
                      >
                        <option value="platform">Platform</option>
                        <option value="gramverse">GRAMVERSE</option>
                        <option value="probashi-connect">Probashi Connect</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700">
                        {isBn ? 'গুরুত্ব' : 'Priority'}
                      </label>
                      <select
                        value={annPriority}
                        onChange={(e) =>
                          setAnnPriority(e.target.value as 'normal' | 'important' | 'urgent')
                        }
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2"
                      >
                        <option value="normal">Normal</option>
                        <option value="important">Important</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'শিরোনাম (বাংলা)' : 'Title (Bengali)'}
                    </label>
                    <input
                      type="text"
                      value={annTitleBn}
                      onChange={(e) => setAnnTitleBn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'শিরোনাম (ইংরেজি)' : 'Title (English)'}
                    </label>
                    <input
                      type="text"
                      value={annTitleEn}
                      onChange={(e) => setAnnTitleEn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'বিস্তারিত (বাংলা)' : 'Body (Bengali)'}
                    </label>
                    <textarea
                      rows={2}
                      value={annBodyBn}
                      onChange={(e) => setAnnBodyBn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'বিস্তারিত (ইংরেজি)' : 'Body (English)'}
                    </label>
                    <textarea
                      rows={2}
                      value={annBodyEn}
                      onChange={(e) => setAnnBodyEn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-md bg-[#006A4E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                  >
                    {isBn ? 'ঘোষণা প্রকাশ করুন' : 'Publish Announcement'}
                  </button>
                </div>
              </form>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {isBn ? 'প্রকাশিত ঘোষণাসমূহ' : 'Published Announcements'}
                </h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {announcements.map((a) => (
                    <div key={a.id} className="py-3.5 text-xs">
                      <p className="text-[11px] text-slate-500">
                        <span className="font-semibold uppercase text-[#006A4E]">{a.moduleKey}</span>{' '}
                        · {a.priority} · <span className="tabular-nums">{a.createdAt.slice(0, 10)}</span>
                      </p>
                      <p className="mt-1 font-bold text-slate-900">
                        {isBn ? a.title.bn : a.title.en}
                      </p>
                      <p className="mt-1 text-slate-600">{isBn ? a.body.bn : a.body.en}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : section === 'reports' ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h1 className="font-display text-lg font-bold text-slate-900">
                {isBn ? 'রিপোর্টকৃত কন্টেন্ট মডারেশন' : 'Reported Content Moderation'}
              </h1>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={reportSearch}
                    onChange={(e) => {
                      setReportSearch(e.target.value);
                      setReportPage(1);
                    }}
                    placeholder={isBn ? 'রিপোর্ট খুঁজুন...' : 'Search reports...'}
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-[#006A4E] focus:outline-none"
                  />
                </div>
                <select
                  value={reportFilter}
                  onChange={(e) => {
                    setReportFilter(e.target.value as 'all' | 'open' | 'resolved' | 'dismissed');
                    setReportPage(1);
                  }}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="all">{isBn ? 'সকল অবস্থা' : 'All Statuses'}</option>
                  <option value="open">Open</option>
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed</option>
                </select>
              </div>

              {pagedReports.length === 0 ? (
                <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                  {isBn ? 'কোনো রিপোর্ট পাওয়া যায়নি।' : 'No matching content reports.'}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {pagedReports.map((rep) => (
                    <div
                      key={rep.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{rep.target_title}</p>
                        <p className="mt-0.5 text-slate-600">
                          {rep.reason} — {rep.details || '—'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                          {rep.target_type} · {rep.status} · {rep.created_at.slice(0, 10)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleReportDecision(rep, 'resolved')}
                          className="rounded bg-[#006A4E] px-3 py-1.5 font-semibold text-white hover:bg-[#00553e]"
                        >
                          {isBn ? 'সমাধান' : 'Resolve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReportDecision(rep, 'dismissed')}
                          className="rounded border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {isBn ? 'খারিজ' : 'Dismiss'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600 tabular-nums">
                <span>
                  {isBn
                    ? `পৃষ্ঠা ${reportPage} / ${reportTotalPages}`
                    : `Page ${reportPage} of ${reportTotalPages}`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={reportPage <= 1}
                    onClick={() => setReportPage((p) => Math.max(1, p - 1))}
                    className="rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                  >
                    {isBn ? 'আগে' : 'Prev'}
                  </button>
                  <button
                    type="button"
                    disabled={reportPage >= reportTotalPages}
                    onClick={() => setReportPage((p) => Math.min(reportTotalPages, p + 1))}
                    className="rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                  >
                    {isBn ? 'পরে' : 'Next'}
                  </button>
                </div>
              </div>
            </div>
          ) : section === 'notifications' ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleBroadcastSubmit}
                className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7"
              >
                <h1 className="font-display text-lg font-bold text-slate-900">
                  {isBn ? 'সমন্বিত ইন-অ্যাপ বিজ্ঞপ্তি ব্রডকাস্ট' : 'Unified In-App Notification Broadcast'}
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  {isBn
                    ? 'অ্যাপয়েন্টমেন্ট, শিক্ষা, কমিউনিটি বা সেবা অনুরোধ সংক্রান্ত দ্বিভাষিক বিজ্ঞপ্তি পাঠান।'
                    : 'Deliver bilingual in-app alerts categorized by module and update type.'}
                </p>

                <div className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
                  <div>
                    <label className="font-semibold text-slate-700">{isBn ? 'মডিউল' : 'Module'}</label>
                    <select
                      value={notifModule}
                      onChange={(e) => setNotifModule(e.target.value as 'platform' | ModuleSlug)}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="platform">Platform</option>
                      <option value="gramverse">GRAMVERSE</option>
                      <option value="probashi-connect">Probashi Connect</option>
                      <option value="porashona-360">PORASHONA 360</option>
                      <option value="digital-doctor-khana">Digital Doctor Khana</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'বিজ্ঞপ্তির ধরন' : 'Category'}
                    </label>
                    <select
                      value={notifCategory}
                      onChange={(e) => setNotifCategory(e.target.value as NotificationCategory)}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="announcement">Announcement</option>
                      <option value="appointment">Appointment Update</option>
                      <option value="learning">Learning Update</option>
                      <option value="community">Community Notice</option>
                      <option value="service_request">Service Request</option>
                      <option value="system">System</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'শিরোনাম (বাংলা)' : 'Title (Bengali)'}
                    </label>
                    <input
                      type="text"
                      value={notifTitleBn}
                      onChange={(e) => setNotifTitleBn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'শিরোনাম (ইংরেজি)' : 'Title (English)'}
                    </label>
                    <input
                      type="text"
                      value={notifTitleEn}
                      onChange={(e) => setNotifTitleEn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'বার্তা (বাংলা)' : 'Body (Bengali)'}
                    </label>
                    <textarea
                      rows={2}
                      value={notifBodyBn}
                      onChange={(e) => setNotifBodyBn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'বার্তা (ইংরেজি)' : 'Body (English)'}
                    </label>
                    <textarea
                      rows={2}
                      value={notifBodyEn}
                      onChange={(e) => setNotifBodyEn(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold text-slate-700">
                      {isBn ? 'অ্যাকশন রুট (অভ্যন্তরীণ পথ)' : 'Action Route (Internal Path)'}
                    </label>
                    <input
                      type="text"
                      value={notifActionUrl}
                      onChange={(e) => setNotifActionUrl(e.target.value)}
                      placeholder="/dashboard/notifications"
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono-num"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-5 rounded-md bg-[#006A4E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                >
                  {isBn ? 'ইন-অ্যাপ বিজ্ঞপ্তি পাঠান' : 'Send In-App Notification'}
                </button>
              </form>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {isBn ? 'ডেলিভারি চ্যানেল প্রস্তুতি' : 'Delivery Channel Status'}
                </h2>
                <ul className="mt-4 space-y-3 text-xs">
                  <li className="flex items-start gap-2.5 rounded-lg border border-[#006A4E]/25 bg-[#006A4E]/5 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                    <div>
                      <p className="font-bold text-slate-900">
                        {isBn ? 'ইন-অ্যাপ বিজ্ঞপ্তি (সক্রিয়)' : 'In-App Notifications (Active)'}
                      </p>
                      <p className="mt-0.5 text-slate-600">
                        {isBn
                          ? 'ড্যাশবোর্ডে বিভাগভিত্তিক ফিল্টার ও পঠিত চিহ্নিতকরণসহ প্রস্তুত।'
                          : 'Live inside the User Dashboard with category filtering and read tracking.'}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <div>
                      <p className="font-bold text-slate-900">
                        {isBn ? 'ইমেইল ডেলিভারি (প্রস্তুত — কী কনফিগার নয়)' : 'Email Delivery (Not Configured)'}
                      </p>
                      <p className="mt-0.5 text-slate-600">
                        {isBn
                          ? 'প্রকৃত RESEND_API_KEY এবং যাচাইকৃত ডোমেইন যুক্ত হলে ইমেইল ডেলিভারি চালু করা যাবে।'
                          : 'Requires RESEND_API_KEY and a verified sender domain before sending external emails.'}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <div>
                      <p className="font-bold text-slate-900">
                        {isBn ? 'ওয়েব পুশ বিজ্ঞপ্তি (প্রস্তুত — কী কনফিগার নয়)' : 'Web Push Notifications (Not Configured)'}
                      </p>
                      <p className="mt-0.5 text-slate-600">
                        {isBn
                          ? 'VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY এবং ব্যবহারকারীর ব্রাউজার অনুমতি প্রয়োজন।'
                          : 'Requires VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and explicit browser permission.'}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          ) : section === 'settings' ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h1 className="font-display text-lg font-bold text-slate-900">
                {isBn ? 'সাইট সেটিংস ব্যবস্থাপনা' : 'Platform Site Settings'}
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                {isBn
                  ? 'কোনো গোপন API কী এখানে সংরক্ষণ করা হয় না। প্রতিটি পরিবর্তন অডিট লগে নথিভুক্ত হয়।'
                  : 'Public and operational configuration records. Secret API keys are never stored here; every update is audit-logged.'}
              </p>

              <div className="mt-5 space-y-4">
                {siteSettings.map((setting) => {
                  const isEditing = editingSettingKey === setting.key;
                  return (
                    <div
                      key={setting.key}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono-num font-bold text-slate-900">
                            {setting.key}
                          </span>
                          <span className="mx-2 text-slate-300">·</span>
                          <span className="text-slate-500">
                            {setting.is_public ? 'Public' : 'Admin Only'}
                          </span>
                        </div>
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSettingKey(setting.key);
                              setSettingJsonDraft(JSON.stringify(setting.value, null, 2));
                            }}
                            className="rounded border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {isBn ? 'সম্পাদনা' : 'Edit JSON'}
                          </button>
                        )}
                      </div>
                      <p className="mt-1 text-slate-600">{setting.description}</p>

                      {isEditing ? (
                        <div className="mt-3 space-y-2">
                          <textarea
                            rows={5}
                            value={settingJsonDraft}
                            onChange={(e) => setSettingJsonDraft(e.target.value)}
                            className="w-full rounded-md border border-slate-300 bg-white p-2.5 font-mono-num text-[11px]"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveSetting(setting)}
                              className="rounded bg-[#006A4E] px-3 py-1.5 font-semibold text-white hover:bg-[#00553e]"
                            >
                              {isBn ? 'সংরক্ষণ করুন' : 'Save Changes'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSettingKey(null)}
                              className="rounded border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700"
                            >
                              {isBn ? 'বাতিল' : 'Cancel'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <pre className="mt-2.5 overflow-x-auto rounded border border-slate-200 bg-white p-2.5 font-mono-num text-[11px] text-slate-700">
                          {JSON.stringify(setting.value, null, 2)}
                        </pre>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h1 className="font-display text-lg font-bold text-slate-900">
                {isBn ? 'অপরিবর্তনীয় অ্যাডমিন অডিট লগ' : 'Immutable Admin Audit Logs'}
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                {isBn
                  ? 'প্রতিটি ভূমিকা পরিবর্তন, মডারেশন সিদ্ধান্ত, বিজ্ঞপ্তি ব্রডকাস্ট এবং সেটিংস পরিবর্তনের পূর্ণ বিবরণ।'
                  : 'Append-only record of administrative role grants, revocations, approvals, broadcasts, and site setting changes.'}
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => {
                      setAuditSearch(e.target.value);
                      setAuditPage(1);
                    }}
                    placeholder={isBn ? 'অ্যাকশন বা অ্যাডমিন খুঁজুন...' : 'Filter by action, actor, or target...'}
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs"
                  />
                </div>
                <select
                  value={auditModuleFilter}
                  onChange={(e) => {
                    setAuditModuleFilter(e.target.value as 'all' | 'platform' | ModuleSlug);
                    setAuditPage(1);
                  }}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="all">{isBn ? 'সকল মডিউল' : 'All Modules'}</option>
                  <option value="platform">Platform</option>
                  <option value="gramverse">GRAMVERSE</option>
                  <option value="probashi-connect">Probashi Connect</option>
                  <option value="porashona-360">PORASHONA 360</option>
                  <option value="digital-doctor-khana">Digital Doctor Khana</option>
                </select>
              </div>

              {pagedAudits.length === 0 ? (
                <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                  {isBn ? 'কোনো অডিট লগ এন্ট্রি নেই।' : 'No audit log entries recorded yet.'}
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-2 pr-3">{isBn ? 'সময়' : 'Timestamp'}</th>
                        <th className="py-2 pr-3">{isBn ? 'অ্যাডমিন' : 'Actor'}</th>
                        <th className="py-2 pr-3">{isBn ? 'অ্যাকশন' : 'Action'}</th>
                        <th className="py-2 pr-3">{isBn ? 'মডিউল' : 'Module'}</th>
                        <th className="py-2">{isBn ? 'লক্ষ্য' : 'Target'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pagedAudits.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2.5 pr-3 font-mono-num text-[11px] text-slate-500">
                            {new Date(log.created_at).toLocaleString()}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-700">{log.actor_email || '—'}</td>
                          <td className="py-2.5 pr-3 font-mono-num font-semibold text-slate-900">
                            {log.action}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600">{log.module_key}</td>
                          <td className="py-2.5 text-slate-700">{log.target_label}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600 tabular-nums">
                <span>
                  {isBn
                    ? `পৃষ্ঠা ${auditPage} / ${auditTotalPages}`
                    : `Page ${auditPage} of ${auditTotalPages}`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={auditPage <= 1}
                    onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                    className="rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                  >
                    {isBn ? 'আগে' : 'Prev'}
                  </button>
                  <button
                    type="button"
                    disabled={auditPage >= auditTotalPages}
                    onClick={() => setAuditPage((p) => Math.min(auditTotalPages, p + 1))}
                    className="rounded border border-slate-300 px-2.5 py-1 font-semibold disabled:opacity-40"
                  >
                    {isBn ? 'পরে' : 'Next'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || (isBn ? 'নিশ্চিত করুন' : 'Confirm')}
        cancelLabel={isBn ? 'বাতিল করুন' : 'Cancel'}
        tone={confirmState?.tone || 'primary'}
        loading={confirmBusy}
        onConfirm={runConfirmedAction}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
