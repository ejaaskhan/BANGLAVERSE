import type {
  AdminAuditLogRecord,
  AdminUserSummary,
  BanglaverseRole,
  ModuleSlug,
  NotificationCategory,
  SiteSetting,
  SystemStatusSnapshot,
} from '../types/database';

const LOCAL_AUDIT_KEY = 'banglaverse_admin_preview_audit_logs';
const LOCAL_SETTINGS_KEY = 'banglaverse_admin_preview_settings';

export const SAMPLE_ADMIN_USERS: AdminUserSummary[] = [
  {
    id: 'sample-usr-01',
    full_name: 'Dev. E (Platform Architect)',
    display_name: 'Dev. E',
    email: 'admin-preview@banglaverse.example',
    district: 'Dhaka',
    preferred_language: 'bn',
    roles: ['super_admin', 'admin', 'citizen'],
    created_at: '2026-01-10T08:00:00Z',
    is_sample: true,
  },
  {
    id: 'sample-usr-02',
    full_name: 'Farhana Yasmin',
    display_name: 'Farhana Y.',
    email: 'moderator-preview@banglaverse.example',
    district: 'Chattogram',
    preferred_language: 'bn',
    roles: ['moderator', 'citizen'],
    created_at: '2026-01-18T11:30:00Z',
    is_sample: true,
  },
  {
    id: 'sample-usr-03',
    full_name: 'Mahmudul Hasan',
    display_name: 'Mahmudul H.',
    email: 'teacher-preview@banglaverse.example',
    district: 'Sylhet',
    preferred_language: 'bn',
    roles: ['teacher', 'citizen'],
    created_at: '2026-01-22T09:15:00Z',
    is_sample: true,
  },
  {
    id: 'sample-usr-04',
    full_name: 'Dr. Sample Clinician (Unverified)',
    display_name: 'Clinician Account',
    email: 'provider-preview@banglaverse.example',
    district: 'Rajshahi',
    preferred_language: 'en',
    roles: ['healthcare_provider', 'citizen'],
    created_at: '2026-02-01T14:20:00Z',
    is_sample: true,
  },
  {
    id: 'sample-usr-05',
    full_name: 'Kamrul Islam',
    display_name: 'Kamrul I.',
    email: 'service-preview@banglaverse.example',
    district: 'Bogura',
    preferred_language: 'bn',
    roles: ['local_service_provider', 'citizen'],
    created_at: '2026-02-05T07:45:00Z',
    is_sample: true,
  },
  {
    id: 'sample-usr-06',
    full_name: 'Nusrat Jahan',
    display_name: 'Nusrat J.',
    email: 'parent-preview@banglaverse.example',
    district: 'Khulna',
    preferred_language: 'bn',
    roles: ['parent', 'citizen'],
    created_at: '2026-02-11T16:10:00Z',
    is_sample: true,
  },
  {
    id: 'sample-usr-07',
    full_name: 'Tanvir Ahmed',
    display_name: 'Tanvir A.',
    email: 'student-preview@banglaverse.example',
    district: 'Mymensingh',
    preferred_language: 'bn',
    roles: ['student', 'citizen'],
    created_at: '2026-02-14T10:00:00Z',
    is_sample: true,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSetting[] = [
  {
    key: 'brand',
    value: {
      name: 'BANGLAVERSE',
      tagline_en: 'One Nation. One Digital Universe.',
      tagline_bn: 'এক বাংলাদেশ, এক ডিজিটাল বিশ্ব।',
      developer: 'Developed by Dev. E',
    },
    description: 'Core public brand identity and tagline metadata',
    is_public: true,
    updated_at: '2026-02-20T00:00:00Z',
  },
  {
    key: 'active_modules',
    value: {
      gramverse: 'active',
      'probashi-connect': 'active',
      'porashona-360': 'active',
      'digital-doctor-khana': 'active',
    },
    description: 'Publication status for the four integrated ecosystem modules',
    is_public: true,
    updated_at: '2026-02-20T00:00:00Z',
  },
  {
    key: 'notification_channels',
    value: {
      in_app: true,
      email_configured: false,
      push_configured: false,
    },
    description: 'Active delivery channels (Email/Push remain off until provider keys are set)',
    is_public: true,
    updated_at: '2026-02-20T00:00:00Z',
  },
  {
    key: 'security_posture',
    value: {
      rls_enforced: true,
      ai_rate_limit_rpm: 15,
      self_role_escalation_blocked: true,
    },
    description: 'Server-side rate limiting and RBAC guard configuration',
    is_public: false,
    updated_at: '2026-02-20T00:00:00Z',
  },
];

export async function fetchSystemStatus(): Promise<SystemStatusSnapshot> {
  try {
    const res = await fetch('/api/system/status');
    if (res.ok) {
      return (await res.json()) as SystemStatusSnapshot;
    }
  } catch {
    // fallback if server unreachable
  }
  return {
    serverHealthy: false,
    timestamp: new Date().toISOString(),
    geminiAiConfigured: false,
    geminiModel: null,
    supabaseClientConfigured: false,
    supabaseAdminConfigured: false,
    emailProviderConfigured: false,
    pushProviderConfigured: false,
    aiRateLimitPerMinute: 15,
  };
}

export function loadPreviewAuditLogs(): AdminAuditLogRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_AUDIT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AdminAuditLogRecord[]) : [];
  } catch {
    return [];
  }
}

export function appendPreviewAuditLog(
  entry: Omit<AdminAuditLogRecord, 'id' | 'created_at'>,
): AdminAuditLogRecord[] {
  const nextRecord: AdminAuditLogRecord = {
    ...entry,
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    created_at: new Date().toISOString(),
  };
  const next = [nextRecord, ...loadPreviewAuditLogs()].slice(0, 100);
  try {
    window.localStorage.setItem(LOCAL_AUDIT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function loadPreviewSiteSettings(): SiteSetting[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SETTINGS_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as SiteSetting[])
      : DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function savePreviewSiteSettings(settings: SiteSetting[]): void {
  try {
    window.localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export async function fetchLiveAdminOverview(accessToken?: string): Promise<{
  live: boolean;
  metrics?: {
    totalUsers: number;
    pendingApprovals: number;
    reportedContent: number;
    pendingAppointments: number;
    unverifiedDoctors: number;
  };
  auditLogs?: AdminAuditLogRecord[];
  error?: string;
}> {
  if (!accessToken) return { live: false };
  try {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      return { live: false, error: payload.error };
    }
    const data = (await res.json()) as {
      metrics: {
        totalUsers: number;
        pendingApprovals: number;
        reportedContent: number;
        pendingAppointments: number;
        unverifiedDoctors: number;
      };
      auditLogs: AdminAuditLogRecord[];
    };
    return { live: true, metrics: data.metrics, auditLogs: data.auditLogs };
  } catch {
    return { live: false };
  }
}

export async function fetchLiveAdminUsers(accessToken?: string): Promise<{
  live: boolean;
  users: AdminUserSummary[];
}> {
  if (!accessToken) return { live: false, users: SAMPLE_ADMIN_USERS };
  try {
    const res = await fetch('/api/admin/users', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return { live: false, users: SAMPLE_ADMIN_USERS };
    const data = (await res.json()) as { users: AdminUserSummary[] };
    return { live: true, users: data.users };
  } catch {
    return { live: false, users: SAMPLE_ADMIN_USERS };
  }
}

export async function mutateUserRoleOnServer(params: {
  accessToken?: string;
  userId: string;
  role: BanglaverseRole;
  operation: 'grant' | 'revoke';
  targetLabel: string;
}): Promise<{ persistedToServer: boolean; error?: string }> {
  if (!params.accessToken) {
    return { persistedToServer: false };
  }

  try {
    const res = await fetch(`/api/admin/users/${encodeURIComponent(params.userId)}/roles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.accessToken}`,
      },
      body: JSON.stringify({
        role: params.role,
        operation: params.operation,
        targetLabel: params.targetLabel,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; code?: string };
    if (res.status === 503 && data.code === 'ADMIN_BACKEND_NOT_CONFIGURED') {
      return { persistedToServer: false };
    }
    if (!res.ok) {
      return { persistedToServer: false, error: data.error || 'Server rejected role change.' };
    }
    return { persistedToServer: true };
  } catch {
    return { persistedToServer: false, error: 'Network error contacting admin server.' };
  }
}

export async function saveSiteSettingOnServer(params: {
  accessToken?: string;
  setting: SiteSetting;
}): Promise<{ persistedToServer: boolean; error?: string }> {
  if (!params.accessToken) return { persistedToServer: false };
  try {
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.accessToken}`,
      },
      body: JSON.stringify(params.setting),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
    if (res.status === 503 && data.code === 'ADMIN_BACKEND_NOT_CONFIGURED') {
      return { persistedToServer: false };
    }
    if (!res.ok) return { persistedToServer: false, error: data.error || 'Failed to save setting.' };
    return { persistedToServer: true };
  } catch {
    return { persistedToServer: false, error: 'Network error saving site setting.' };
  }
}

export async function broadcastNotificationOnServer(params: {
  accessToken?: string;
  module_key: 'platform' | ModuleSlug;
  category: NotificationCategory;
  title_bn: string;
  title_en: string;
  body_bn: string;
  body_en: string;
  action_url: string;
}): Promise<{ persistedToServer: boolean; sentCount?: number; error?: string }> {
  if (!params.accessToken) return { persistedToServer: false };
  try {
    const res = await fetch('/api/admin/notifications/broadcast', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.accessToken}`,
      },
      body: JSON.stringify(params),
    });
    const data = (await res.json().catch(() => ({}))) as {
      sentCount?: number;
      error?: string;
      code?: string;
    };
    if (res.status === 503 && data.code === 'ADMIN_BACKEND_NOT_CONFIGURED') {
      return { persistedToServer: false };
    }
    if (!res.ok) {
      return { persistedToServer: false, error: data.error || 'Notification broadcast failed.' };
    }
    return { persistedToServer: true, sentCount: data.sentCount ?? 0 };
  } catch {
    return { persistedToServer: false, error: 'Network error sending broadcast.' };
  }
}
