import { isSupabaseConfigured, supabase } from './supabase';
import {
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_COMMUNITY_EVENTS,
  SAMPLE_COMMUNITY_POSTS,
  SAMPLE_LOCAL_SERVICES,
} from '../data/gramverseData';
import { SAMPLE_EMBASSIES, SAMPLE_PROBASHI_COMMUNITY, TOP_8_COUNTRIES } from '../data/probashiData';
import type { CountryInfo } from '../data/probashiData';
import { SAMPLE_AGRICULTURE_RESOURCES } from '../data/gramverseData';
import type {
  AgricultureResourceItem,
  AnnouncementItem,
  CommunityEventItem,
  CommunityPostItem,
  CommunityPostType,
  ContentReportRecord,
  EmbassyItem,
  ExpatriateProfileRecord,
  LocalServiceCategory,
  LocalServiceItem,
  ModerationStatus,
  ReportTargetType,
  SavedServiceItem,
  SupportRequestRecord,
  SupportRequestType,
} from '../types/ecosystem';

const LOCAL_SAVED_KEY = 'banglaverse_preview_saved_v1';

export interface RepoResult<T> {
  data: T;
  source: 'supabase' | 'sample';
  error: string | null;
}

export async function fetchLocalServices(includePending = false): Promise<RepoResult<LocalServiceItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: SAMPLE_LOCAL_SERVICES, source: 'sample', error: null };
  }

  try {
    let query = supabase
      .from('local_services')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!includePending) {
      query = query.eq('moderation_status', 'approved');
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return {
        data: SAMPLE_LOCAL_SERVICES,
        source: 'sample',
        error: error ? error.message : null,
      };
    }

    const mapped: LocalServiceItem[] = data.map((row) => ({
      id: row.id as string,
      locationId: (row.location_id as string) ?? '',
      locationPath: {
        bn: (row.address_bn as string) || 'বাংলাদেশ',
        en: (row.address_en as string) || 'Bangladesh',
      },
      districtCode: '',
      category: row.category as LocalServiceCategory,
      name: { bn: row.name_bn as string, en: row.name_en as string },
      description: { bn: row.description_bn as string, en: row.description_en as string },
      providerName: (row.provider_name as string) || '',
      contactPhone: (row.contact_phone as string) || '',
      contactHours: {
        bn: (row.contact_hours_bn as string) || '',
        en: (row.contact_hours_en as string) || '',
      },
      address: { bn: (row.address_bn as string) || '', en: (row.address_en as string) || '' },
      isSample: Boolean(row.is_sample),
      moderationStatus: row.moderation_status as ModerationStatus,
      createdAt: row.created_at as string,
    }));

    return { data: mapped, source: 'supabase', error: null };
  } catch {
    return { data: SAMPLE_LOCAL_SERVICES, source: 'sample', error: null };
  }
}

export async function submitLocalService(payload: {
  userId: string;
  category: LocalServiceCategory;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  providerName: string;
  contactPhone: string;
  addressBn: string;
  addressEn: string;
}): Promise<{ ok: boolean; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Supabase is not configured. Connect Supabase to submit live listings.',
    };
  }

  const { error } = await supabase.from('local_services').insert({
    category: payload.category,
    name_bn: payload.nameBn.trim(),
    name_en: payload.nameEn.trim() || payload.nameBn.trim(),
    description_bn: payload.descriptionBn.trim(),
    description_en: payload.descriptionEn.trim() || payload.descriptionBn.trim(),
    provider_name: payload.providerName.trim(),
    contact_phone: payload.contactPhone.trim(),
    address_bn: payload.addressBn.trim(),
    address_en: payload.addressEn.trim() || payload.addressBn.trim(),
    is_sample: false,
    moderation_status: 'pending',
    created_by: payload.userId,
  });

  return { ok: !error, error: error ? error.message : null };
}

export async function fetchCommunityPosts(
  moduleKey: 'gramverse' | 'probashi-connect',
  includePending = false
): Promise<RepoResult<CommunityPostItem[]>> {
  const fallback =
    moduleKey === 'gramverse' ? SAMPLE_COMMUNITY_POSTS : SAMPLE_PROBASHI_COMMUNITY;

  if (!isSupabaseConfigured || !supabase) {
    return { data: fallback, source: 'sample', error: null };
  }

  try {
    let query = supabase
      .from('community_posts')
      .select('*')
      .eq('module_key', moduleKey)
      .order('created_at', { ascending: false })
      .limit(80);

    if (!includePending) {
      query = query.eq('moderation_status', 'approved');
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return { data: fallback, source: 'sample', error: error ? error.message : null };
    }

    const mapped: CommunityPostItem[] = data.map((row) => ({
      id: row.id as string,
      moduleKey: row.module_key as 'gramverse' | 'probashi-connect',
      postType: row.post_type as CommunityPostType,
      countryCode: (row.country_code as string) || '',
      locationLabel: {
        bn: (row.country_code as string) || 'বাংলাদেশ',
        en: (row.country_code as string) || 'Bangladesh',
      },
      title: { bn: row.title_bn as string, en: row.title_en as string },
      body: { bn: row.body_bn as string, en: row.body_en as string },
      authorLabel: (row.author_label as string) || 'Community Member',
      contactHint: (row.contact_hint as string) || '',
      isSample: Boolean(row.is_sample),
      moderationStatus: row.moderation_status as ModerationStatus,
      createdAt: row.created_at as string,
    }));

    return { data: mapped, source: 'supabase', error: null };
  } catch {
    return { data: fallback, source: 'sample', error: null };
  }
}

export async function submitCommunityPost(payload: {
  userId: string;
  moduleKey: 'gramverse' | 'probashi-connect';
  postType: CommunityPostType;
  title: string;
  body: string;
  authorLabel: string;
  countryCode?: string;
}): Promise<{ ok: boolean; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error: 'Supabase is not configured. Connect Supabase to publish moderated posts.',
    };
  }

  const { error } = await supabase.from('community_posts').insert({
    module_key: payload.moduleKey,
    post_type: payload.postType,
    country_code: payload.countryCode ?? '',
    title_bn: payload.title.trim(),
    title_en: payload.title.trim(),
    body_bn: payload.body.trim(),
    body_en: payload.body.trim(),
    author_label: payload.authorLabel.trim() || 'Member',
    is_sample: false,
    moderation_status: 'pending',
    author_id: payload.userId,
  });

  return { ok: !error, error: error ? error.message : null };
}

export async function fetchCommunityEvents(): Promise<RepoResult<CommunityEventItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: SAMPLE_COMMUNITY_EVENTS, source: 'sample', error: null };
  }
  try {
    const { data, error } = await supabase
      .from('community_events')
      .select('*')
      .eq('moderation_status', 'approved')
      .order('event_date', { ascending: true })
      .limit(30);
    if (error || !data || data.length === 0) {
      return { data: SAMPLE_COMMUNITY_EVENTS, source: 'sample', error: null };
    }
    return {
      source: 'supabase',
      error: null,
      data: data.map((row) => ({
        id: row.id as string,
        moduleKey: row.module_key as 'gramverse' | 'probashi-connect',
        title: { bn: row.title_bn as string, en: row.title_en as string },
        description: { bn: row.description_bn as string, en: row.description_en as string },
        organizer: { bn: row.organizer_bn as string, en: row.organizer_en as string },
        eventDate: row.event_date as string,
        venue: { bn: row.venue_bn as string, en: row.venue_en as string },
        isSample: Boolean(row.is_sample),
        moderationStatus: row.moderation_status as ModerationStatus,
      })),
    };
  } catch {
    return { data: SAMPLE_COMMUNITY_EVENTS, source: 'sample', error: null };
  }
}

export async function fetchAnnouncements(includePending = false): Promise<RepoResult<AnnouncementItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: SAMPLE_ANNOUNCEMENTS, source: 'sample', error: null };
  }
  try {
    let query = supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);
    if (!includePending) {
      query = query.eq('moderation_status', 'approved');
    }
    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return { data: SAMPLE_ANNOUNCEMENTS, source: 'sample', error: null };
    }
    return {
      source: 'supabase',
      error: null,
      data: data.map((row) => ({
        id: row.id as string,
        moduleKey: row.module_key as 'platform' | 'gramverse' | 'probashi-connect',
        priority: row.priority as 'normal' | 'important' | 'urgent',
        title: { bn: row.title_bn as string, en: row.title_en as string },
        body: { bn: row.body_bn as string, en: row.body_en as string },
        isSample: Boolean(row.is_sample),
        moderationStatus: row.moderation_status as ModerationStatus,
        createdAt: row.created_at as string,
      })),
    };
  } catch {
    return { data: SAMPLE_ANNOUNCEMENTS, source: 'sample', error: null };
  }
}

export async function fetchCountries(): Promise<RepoResult<CountryInfo[]>> {
  if (!isSupabaseConfigured || !supabase) return { data: TOP_8_COUNTRIES, source: 'sample', error: null };
  const { data, error } = await supabase.from('countries').select('*').eq('is_sample', false).order('name_en', { ascending: true });
  if (error || !data || data.length === 0) return { data: TOP_8_COUNTRIES, source: 'sample', error: error?.message ?? null };
  const countries = data.map((row: Record<string, unknown>) => ({
    code: String(row.code ?? ''),
    nameBn: String(row.name_bn ?? ''),
    nameEn: String(row.name_en ?? ''),
    flag: '',
    regionBn: String(row.region_bn ?? ''),
    regionEn: String(row.region_en ?? ''),
    regionKey: String(row.region_key ?? ''),
    currencyCode: String(row.currency_code ?? ''),
    emergencyNumber: String(row.emergency_number ?? ''),
    overviewBn: String(row.overview_bn ?? ''),
    overviewEn: String(row.overview_en ?? ''),
    passportGuideBn: String(row.passport_guide_bn ?? ''),
    passportGuideEn: String(row.passport_guide_en ?? ''),
    visaGuideBn: String(row.visa_guide_bn ?? ''),
    visaGuideEn: String(row.visa_guide_en ?? ''),
    remittanceGuideBn: String(row.remittance_guide_bn ?? ''),
    remittanceGuideEn: String(row.remittance_guide_en ?? ''),
    travelGuideBn: String(row.travel_guide_bn ?? ''),
    travelGuideEn: String(row.travel_guide_en ?? ''),
    jobSkillGuideBn: '',
    jobSkillGuideEn: '',
    communityTipBn: '',
    communityTipEn: '',
    visaTypes: [],
    isSample: Boolean(row.is_sample),
  })) as CountryInfo[];
  return { data: countries, source: 'supabase', error: null };
}

export async function fetchAgricultureResources(): Promise<RepoResult<AgricultureResourceItem[]>> {
  if (!isSupabaseConfigured || !supabase) return { data: SAMPLE_AGRICULTURE_RESOURCES, source: 'sample', error: null };
  const { data, error } = await supabase.from('agriculture_resources').select('*').eq('moderation_status', 'approved').order('created_at', { ascending: false });
  if (error || !data || data.length === 0) return { data: SAMPLE_AGRICULTURE_RESOURCES, source: 'sample', error: error?.message ?? null };
  const resources = data.map((row: Record<string, unknown>) => ({
    id: String(row.id),
    resourceType: String(row.resource_type ?? ''),
    seasonBn: (row.season_bn as string | null) ?? null,
    seasonEn: (row.season_en as string | null) ?? null,
    titleBn: String(row.title_bn ?? ''),
    titleEn: String(row.title_en ?? ''),
    summaryBn: String(row.summary_bn ?? ''),
    summaryEn: String(row.summary_en ?? ''),
    detailsBn: String(row.details_bn ?? ''),
    detailsEn: String(row.details_en ?? ''),
    contact: (row.contact as string | null) ?? null,
    isSample: Boolean(row.is_sample),
  })) as AgricultureResourceItem[];
  return { data: resources, source: 'supabase', error: null };
}

export async function fetchEmbassyDirectory(includePending = false): Promise<RepoResult<EmbassyItem[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: SAMPLE_EMBASSIES, source: 'sample', error: null };
  }
  try {
    let query = supabase.from('embassy_directory').select('*').limit(60);
    if (!includePending) {
      query = query.eq('moderation_status', 'approved');
    }
    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return { data: SAMPLE_EMBASSIES, source: 'sample', error: null };
    }
    return {
      source: 'supabase',
      error: null,
      data: data.map((row) => ({
        id: row.id as string,
        countryCode: row.country_code as EmbassyItem['countryCode'],
        missionName: { bn: row.mission_name_bn as string, en: row.mission_name_en as string },
        city: { bn: row.city_bn as string, en: row.city_en as string },
        addressGuidance: {
          bn: row.address_guidance_bn as string,
          en: row.address_guidance_en as string,
        },
        serviceHours: { bn: row.service_hours_bn as string, en: row.service_hours_en as string },
        helplineNote: { bn: row.helpline_note_bn as string, en: row.helpline_note_en as string },
        isSample: Boolean(row.is_sample),
        moderationStatus: row.moderation_status as ModerationStatus,
      })),
    };
  } catch {
    return { data: SAMPLE_EMBASSIES, source: 'sample', error: null };
  }
}

// ============================================================================
// FAVORITES / SAVED SERVICES (Live Supabase when signed in; local preview only otherwise)
// ============================================================================

function readPreviewSaved(): SavedServiceItem[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedServiceItem[]) : [];
  } catch {
    return [];
  }
}

function writePreviewSaved(items: SavedServiceItem[]) {
  try {
    window.localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchSavedServices(userId: string | null): Promise<RepoResult<SavedServiceItem[]>> {
  if (isSupabaseConfigured && supabase && userId) {
    try {
      const { data, error } = await supabase
        .from('saved_services')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (!error && data) {
        return { data: data as SavedServiceItem[], source: 'supabase', error: null };
      }
    } catch {
      // Fallback below
    }
  }
  return { data: readPreviewSaved(), source: 'sample', error: null };
}

export async function toggleSavedService(
  userId: string | null,
  item: Omit<SavedServiceItem, 'id' | 'created_at'>
): Promise<{ saved: boolean; source: 'supabase' | 'sample' }> {
  if (isSupabaseConfigured && supabase && userId) {
    const { data: existing } = await supabase
      .from('saved_services')
      .select('id')
      .eq('user_id', userId)
      .eq('item_type', item.item_type)
      .eq('item_id', item.item_id)
      .maybeSingle();

    if (existing?.id) {
      await supabase.from('saved_services').delete().eq('id', existing.id);
      return { saved: false, source: 'supabase' };
    }

    await supabase.from('saved_services').insert({
      user_id: userId,
      item_type: item.item_type,
      item_id: item.item_id,
      item_title_bn: item.item_title_bn,
      item_title_en: item.item_title_en,
      item_route: item.item_route,
    });
    return { saved: true, source: 'supabase' };
  }

  const current = readPreviewSaved();
  const exists = current.some(
    (x) => x.item_type === item.item_type && x.item_id === item.item_id
  );
  if (exists) {
    writePreviewSaved(
      current.filter((x) => !(x.item_type === item.item_type && x.item_id === item.item_id))
    );
    return { saved: false, source: 'sample' };
  }

  const next: SavedServiceItem = {
    ...item,
    id: `local-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  writePreviewSaved([next, ...current]);
  return { saved: true, source: 'sample' };
}

// ============================================================================
// EXPATRIATE PROFILE & PRIVATE SUPPORT REQUESTS
// ============================================================================

export async function fetchExpatriateProfile(
  userId: string
): Promise<{ data: ExpatriateProfileRecord | null; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Supabase not configured' };
  }
  const { data, error } = await supabase
    .from('expatriate_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  return { data: (data as ExpatriateProfileRecord | null) ?? null, error: error ? error.message : null };
}

export async function saveExpatriateProfile(
  record: ExpatriateProfileRecord
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }
  const { error } = await supabase.from('expatriate_profiles').upsert(
    {
      user_id: record.user_id,
      residence_country_code: record.residence_country_code || null,
      residence_city: record.residence_city.trim(),
      occupation: record.occupation.trim(),
      home_district: record.home_district.trim(),
      emergency_contact_name: record.emergency_contact_name.trim(),
      emergency_contact_phone: record.emergency_contact_phone.trim(),
      family_member_count: Math.max(0, Math.min(30, Number(record.family_member_count) || 0)),
    },
    { onConflict: 'user_id' }
  );
  return { error: error ? error.message : null };
}

export async function submitSupportRequest(payload: {
  userId: string | null;
  moduleKey: 'gramverse' | 'probashi-connect';
  requestType: SupportRequestType;
  countryCode: string;
  homeDistrict: string;
  requesterName: string;
  contactChannel: string;
  details: string;
  urgency: 'normal' | 'priority';
}): Promise<{ persisted: boolean; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { persisted: false, error: null };
  }
  if (!payload.userId) {
    return {
      persisted: false,
      error: 'Please sign in to submit a private support request to Supabase.',
    };
  }

  const { error } = await supabase.from('support_requests').insert({
    user_id: payload.userId,
    module_key: payload.moduleKey,
    request_type: payload.requestType,
    country_code: payload.countryCode.trim(),
    home_district: payload.homeDistrict.trim(),
    requester_name: payload.requesterName.trim(),
    contact_channel: payload.contactChannel.trim(),
    details: payload.details.trim(),
    urgency: payload.urgency,
  });

  return { persisted: !error, error: error ? error.message : null };
}

export async function fetchSupportRequestsForModeration(): Promise<RepoResult<SupportRequestRecord[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], source: 'sample', error: null };
  }
  const { data, error } = await supabase
    .from('support_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error || !data) {
    return { data: [], source: 'supabase', error: error ? error.message : null };
  }
  return { data: data as SupportRequestRecord[], source: 'supabase', error: null };
}

// ============================================================================
// CONTENT REPORTS & AUTHORIZED MODERATION ACTIONS
// ============================================================================

export async function submitContentReport(payload: {
  userId: string | null;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
  reason: string;
  details: string;
}): Promise<{ persisted: boolean; error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { persisted: false, error: null };
  }
  if (!payload.userId) {
    return {
      persisted: false,
      error: 'Please sign in to submit a moderation report to Supabase.',
    };
  }

  const { error } = await supabase.from('content_reports').insert({
    reporter_id: payload.userId,
    target_type: payload.targetType,
    target_id: payload.targetId,
    target_title: payload.targetTitle.slice(0, 180),
    reason: payload.reason.trim(),
    details: payload.details.trim(),
  });

  return { persisted: !error, error: error ? error.message : null };
}

export async function fetchContentReports(): Promise<RepoResult<ContentReportRecord[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], source: 'sample', error: null };
  }
  const { data, error } = await supabase
    .from('content_reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error || !data) {
    return { data: [], source: 'supabase', error: error ? error.message : null };
  }
  return { data: data as ContentReportRecord[], source: 'supabase', error: null };
}

export async function moderateRecordStatus(
  table: 'local_services' | 'community_posts' | 'announcements' | 'embassy_directory',
  id: string,
  status: ModerationStatus,
  moderatorId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }
  const updateBody: Record<string, unknown> = { moderation_status: status };
  if (table === 'local_services' || table === 'community_posts') {
    updateBody.moderated_by = moderatorId;
  }
  const { error } = await supabase.from(table).update(updateBody).eq('id', id);
  return { error: error ? error.message : null };
}

export async function deleteModeratedRecord(
  table: 'local_services' | 'community_posts' | 'announcements',
  id: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }
  const { error } = await supabase.from(table).delete().eq('id', id);
  return { error: error ? error.message : null };
}

export async function resolveContentReport(
  id: string,
  status: 'reviewed' | 'resolved' | 'dismissed',
  moderatorId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }
  const { error } = await supabase
    .from('content_reports')
    .update({ status, resolved_by: moderatorId })
    .eq('id', id);
  return { error: error ? error.message : null };
}

export async function updateSupportRequestStatus(
  id: string,
  status: 'open' | 'in_review' | 'resolved' | 'closed',
  moderatorId: string
): Promise<{ error: string | null }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }
  const { error } = await supabase
    .from('support_requests')
    .update({ status, reviewed_by: moderatorId })
    .eq('id', id);
  return { error: error ? error.message : null };
}
