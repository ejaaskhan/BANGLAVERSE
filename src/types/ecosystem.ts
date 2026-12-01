import type { BilingualText } from './database';

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type LocationLevel = 'division' | 'district' | 'upazila' | 'union' | 'village';

export interface LocationNode {
  id: string;
  parentId: string | null;
  level: LocationLevel;
  code: string;
  name: BilingualText;
  isSample: boolean;
}

export type LocalServiceCategory =
  | 'local_shop'
  | 'agriculture_service'
  | 'transport'
  | 'mechanic'
  | 'electrician'
  | 'plumber'
  | 'internet_provider'
  | 'local_professional'
  | 'community_org';

export interface LocalServiceItem {
  id: string;
  locationId: string;
  locationPath: BilingualText;
  districtCode: string;
  category: LocalServiceCategory;
  name: BilingualText;
  description: BilingualText;
  providerName: string;
  contactPhone: string;
  contactHours: BilingualText;
  address: BilingualText;
  isSample: boolean;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

export type CommunityPostType =
  | 'post'
  | 'announcement'
  | 'lost_found'
  | 'help_request'
  | 'notice';

export interface CommunityPostItem {
  id: string;
  moduleKey: 'gramverse' | 'probashi-connect';
  postType: CommunityPostType;
  locationLabel: BilingualText;
  countryCode?: string;
  title: BilingualText;
  body: BilingualText;
  authorLabel: string;
  contactHint?: string;
  isSample: boolean;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

export interface CommunityEventItem {
  id: string;
  moduleKey: 'gramverse' | 'probashi-connect';
  title: BilingualText;
  description: BilingualText;
  organizer: BilingualText;
  eventDate: string;
  venue: BilingualText;
  isSample: boolean;
  moderationStatus: ModerationStatus;
}

export interface AnnouncementItem {
  id: string;
  moduleKey: 'platform' | 'gramverse' | 'probashi-connect';
  priority: 'normal' | 'important' | 'urgent';
  title: BilingualText;
  body: BilingualText;
  isSample: boolean;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

export interface SampleVillageProfile {
  id: string;
  divisionKey:
    | 'dhaka'
    | 'chattogram'
    | 'rajshahi'
    | 'khulna'
    | 'barishal'
    | 'sylhet'
    | 'rangpur'
    | 'mymensingh';
  divisionName: BilingualText;
  districtName: BilingualText;
  upazilaName: BilingualText;
  unionName: BilingualText;
  villageName: BilingualText;
  approximatePopulation: BilingualText;
  overview: BilingualText;
  highlights: BilingualText[];
  mainCrops: BilingualText[];
  localFacilities: BilingualText[];
  transportNote: BilingualText;
  isSample: true;
}

export type AgricultureResourceType = 'crop' | 'guide' | 'farmer_profile' | 'news';

export interface AgricultureResourceItem {
  id: string;
  resourceType: AgricultureResourceType;
  season?: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  details?: BilingualText;
  tips?: BilingualText[];
  sourceLabel: BilingualText;
  locationLabel?: BilingualText;
  isSample: boolean;
  createdAt: string;
}

export type CountryCode = 'uae' | 'ksa' | 'uk' | 'usa' | 'my' | 'sg' | 'qa' | 'it';
export type CountryRegionKey = 'middle_east' | 'southeast_asia' | 'europe' | 'north_america';

export interface CountryEmergencyContact {
  label: BilingualText;
  number: string;
  note: BilingualText;
}

export interface CountryInfo {
  code: CountryCode;
  iso: string;
  regionKey?: CountryRegionKey;
  name: BilingualText;
  region: BilingualText;
  currencyCode: string;
  emergencyNumber: string;
  overview: BilingualText;
  passportGuide: BilingualText;
  visaGuide: BilingualText;
  remittanceGuide: BilingualText;
  jobSkillGuide: BilingualText;
  travelGuide: BilingualText;
  communityTip: BilingualText;
  visaTypes?: BilingualText[];
  documentChecklist?: BilingualText[];
  remittanceChannels?: BilingualText[];
  skillTips?: BilingualText[];
  emergencyContacts?: CountryEmergencyContact[];
  familySupportNote?: BilingualText;
  isSample: boolean;
}

export interface EmbassyItem {
  id: string;
  countryCode: CountryCode;
  missionName: BilingualText;
  city: BilingualText;
  addressGuidance: BilingualText;
  serviceHours: BilingualText;
  helplineNote: BilingualText;
  servicesList?: BilingualText[];
  isSample: boolean;
  moderationStatus: ModerationStatus;
}

export interface ProbashiServiceGuide {
  id: string;
  index: string;
  title: BilingualText;
  summary: BilingualText;
  details: BilingualText;
  disclaimer: BilingualText;
  checklist: BilingualText[];
  relatedRoute?: string;
}

export interface ExpatriateProfileRecord {
  user_id: string;
  residence_country_code: string;
  residence_city: string;
  occupation: string;
  home_district: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  family_member_count: number;
  updated_at?: string;
}

export type SupportRequestType =
  | 'family_assistance'
  | 'emergency_guidance'
  | 'document_help'
  | 'local_service'
  | 'general_help';

export interface SupportRequestRecord {
  id: string;
  user_id?: string;
  module_key: 'gramverse' | 'probashi-connect';
  request_type: SupportRequestType;
  country_code: string;
  home_district: string;
  requester_name: string;
  contact_channel: string;
  details: string;
  urgency: 'normal' | 'priority';
  status: 'open' | 'in_review' | 'resolved' | 'closed';
  created_at: string;
}

export interface SavedServiceItem {
  id: string;
  item_type: 'local_service' | 'country' | 'embassy' | 'agriculture';
  item_id: string;
  item_title_bn: string;
  item_title_en: string;
  item_route: string;
  created_at: string;
}

export type ReportTargetType =
  | 'local_service'
  | 'community_post'
  | 'community_event'
  | 'announcement'
  | 'embassy_directory';

export interface ContentReportRecord {
  id: string;
  target_type: ReportTargetType;
  target_id: string;
  target_title: string;
  reason: string;
  details: string;
  status: 'open' | 'reviewed' | 'resolved' | 'dismissed';
  created_at: string;
}
