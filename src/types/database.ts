export type Language = 'bn' | 'en';

export type BanglaverseRole =
  | 'citizen'
  | 'contributor'
  | 'student'
  | 'teacher'
  | 'parent'
  | 'healthcare_provider'
  | 'local_service_provider'
  | 'moderator'
  | 'admin'
  | 'super_admin';

export const ALL_ASSIGNABLE_ROLES: Array<{
  key: BanglaverseRole;
  bn: string;
  en: string;
  privileged?: boolean;
}> = [
  { key: 'citizen', bn: 'নিবন্ধিত ব্যবহারকারী', en: 'Registered User' },
  { key: 'student', bn: 'শিক্ষার্থী', en: 'Student' },
  { key: 'teacher', bn: 'শিক্ষক', en: 'Teacher' },
  { key: 'parent', bn: 'অভিভাবক', en: 'Parent' },
  { key: 'healthcare_provider', bn: 'স্বাস্থ্যসেবা প্রদানকারী', en: 'Healthcare Provider' },
  { key: 'local_service_provider', bn: 'স্থানীয় সেবা প্রদানকারী', en: 'Local Service Provider' },
  { key: 'contributor', bn: 'কমিউনিটি অবদানকারী', en: 'Contributor' },
  { key: 'moderator', bn: 'মডারেটর', en: 'Moderator', privileged: true },
  { key: 'admin', bn: 'অ্যাডমিন', en: 'Admin', privileged: true },
  { key: 'super_admin', bn: 'সুপার অ্যাডমিন', en: 'Super Admin', privileged: true },
];

export type NotificationCategory =
  | 'appointment'
  | 'learning'
  | 'community'
  | 'service_request'
  | 'announcement'
  | 'system';

export interface Profile {
  id: string;
  full_name: string;
  display_name: string;
  phone: string;
  district: string;
  preferred_language: Language;
  avatar_url: string;
  bio: string;
  location_branch?: 'rural' | 'urban' | null;
  division_id?: string | null;
  district_id?: string | null;
  upazila_id?: string | null;
  thana_id?: string | null;
  local_government_id?: string | null;
  union_id?: string | null;
  municipality_id?: string | null;
  city_corporation_id?: string | null;
  ward_id?: string | null;
  mouza_id?: string | null;
  village_id?: string | null;
  mahalla_id?: string | null;
  locality_id?: string | null;
  formatted_address_bn?: string | null;
  formatted_address_en?: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRecord {
  id: number;
  user_id: string;
  role: BanglaverseRole;
  created_at: string;
}

export type ModuleSlug =
  | 'gramverse'
  | 'probashi-connect'
  | 'porashona-360'
  | 'digital-doctor-khana';

export interface NotificationRecord {
  id: string;
  user_id: string;
  module_key: 'platform' | ModuleSlug;
  category?: NotificationCategory;
  title_bn: string;
  title_en: string;
  body_bn: string;
  body_en: string;
  action_url: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminAuditLogRecord {
  id: string;
  actor_user_id: string | null;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string;
  target_label: string;
  module_key: 'platform' | ModuleSlug;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface AdminUserSummary {
  id: string;
  full_name: string;
  display_name: string;
  email: string;
  district: string;
  preferred_language: Language;
  roles: BanglaverseRole[];
  created_at: string;
  is_sample?: boolean;
}

export interface SystemStatusSnapshot {
  serverHealthy: boolean;
  timestamp: string;
  geminiAiConfigured: boolean;
  geminiModel: string | null;
  supabaseClientConfigured: boolean;
  supabaseAdminConfigured: boolean;
  emailProviderConfigured: boolean;
  pushProviderConfigured: boolean;
  aiRateLimitPerMinute: number;
}

export interface SiteSetting {
  key: string;
  value: Record<string, unknown>;
  description: string;
  is_public: boolean;
  updated_at: string;
}

export interface BilingualText {
  bn: string;
  en: string;
}

export interface ModuleCapability {
  title: BilingualText;
  description: BilingualText;
}

export interface ModuleRoadmapStep {
  phase: BilingualText;
  title: BilingualText;
  summary: BilingualText;
}

export interface ModuleDefinition {
  slug: ModuleSlug;
  index: string;
  name: BilingualText;
  subtitle: BilingualText;
  shortDescription: BilingualText;
  longDescription: BilingualText;
  targetAudience: BilingualText;
  accentHex: string;
  imagePath: string;
  imageAlt: BilingualText;
  capabilities: ModuleCapability[];
  roadmap: ModuleRoadmapStep[];
  previewHighlights: BilingualText[];
}

export interface UpdateItem {
  id: string;
  category: 'platform' | 'modules' | 'community';
  date: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  relatedModule?: ModuleSlug;
  isDemo: boolean;
}

export interface FaqItem {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export interface StatItem {
  id: string;
  value: BilingualText;
  label: BilingualText;
  context: BilingualText;
}
