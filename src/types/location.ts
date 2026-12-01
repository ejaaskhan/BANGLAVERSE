export type LocationBranch = 'rural' | 'urban';

export type BangladeshLocationLevel =
  | 'division'
  | 'district'
  | 'upazila'
  | 'city_corporation'
  | 'municipality'
  | 'thana'
  | 'union'
  | 'ward'
  | 'mouza'
  | 'village'
  | 'mahalla'
  | 'locality';

export type LocationVerificationStatus = 'verified' | 'pending_review' | 'unverified';

export interface LocationRecord {
  id: string;
  parent_id: string | null;
  division_id?: string | null;
  district_id?: string | null;
  upazila_id?: string | null;
  city_corporation_id?: string | null;
  municipality_id?: string | null;
  thana_id?: string | null;
  union_id?: string | null;
  ward_id?: string | null;
  mouza_id?: string | null;
  name_bn: string;
  name_en: string;
  aliases: string[];
  bbs_code: string | null;
  postcode?: string | null;
  ward_number?: number | null;
  thana_category?: string | null;
  administrative_level: BangladeshLocationLevel;
  location_type: 'rural' | 'urban' | 'both';
  latitude?: number | null;
  longitude?: number | null;
  official_url?: string | null;
  is_active: boolean;
  verification_status: LocationVerificationStatus;
  source_id: string | null;
  import_batch_id?: string | null;
  last_verified_at: string;
}

export interface ProfileLocationSelection {
  location_branch: LocationBranch | null;
  division_id: string | null;
  district_id: string | null;
  upazila_id: string | null;
  thana_id: string | null;
  local_government_id: string | null;
  union_id: string | null;
  municipality_id: string | null;
  city_corporation_id: string | null;
  ward_id: string | null;
  mouza_id: string | null;
  village_id: string | null;
  mahalla_id: string | null;
  locality_id: string | null;
  formatted_address_bn: string;
  formatted_address_en: string;
}

export const EMPTY_PROFILE_LOCATION: ProfileLocationSelection = {
  location_branch: null,
  division_id: null,
  district_id: null,
  upazila_id: null,
  thana_id: null,
  local_government_id: null,
  union_id: null,
  municipality_id: null,
  city_corporation_id: null,
  ward_id: null,
  mouza_id: null,
  village_id: null,
  mahalla_id: null,
  locality_id: null,
  formatted_address_bn: '',
  formatted_address_en: '',
};

export interface LocationSearchHit {
  record: LocationRecord;
  path_bn: string;
  path_en: string;
  branch: LocationBranch;
  selection: ProfileLocationSelection;
}

export interface LocationDataSourceRecord {
  id: string;
  code: string;
  name_bn: string;
  name_en: string;
  authority: string;
  source_url: string;
  license: string;
  dataset_version: string;
  notes: string;
  is_official: boolean;
  last_synced_at: string;
}

export interface LocationImportLogRecord {
  id: string;
  batch_code: string;
  file_name: string;
  file_format: 'csv' | 'xlsx' | 'json' | 'sql_seed';
  target_level: BangladeshLocationLevel;
  actor_email: string;
  total_rows: number;
  inserted_count: number;
  updated_count: number;
  skipped_duplicates: number;
  error_count: number;
  status: 'validated' | 'committed' | 'failed' | 'rolled_back';
  validation_summary: {
    missingParents: number;
    invalidHierarchy: number;
    duplicates: number;
    sampleErrors: Array<{ row: number; reason: string }>;
  };
  rolled_back_at: string | null;
  created_at: string;
}

export interface LocationImportValidationReport {
  fileName: string;
  fileFormat: 'csv' | 'xlsx' | 'json';
  targetLevel: BangladeshLocationLevel;
  totalRows: number;
  validRows: number;
  duplicateRows: number;
  missingParentRows: number;
  invalidHierarchyRows: number;
  invalidFieldRows: number;
  errors: Array<{ row: number; name: string; reason: string }>;
  preview: Array<{
    row: number;
    name_bn: string;
    name_en: string;
    bbs_code: string | null;
    parent_label: string;
    status: 'valid' | 'duplicate' | 'error';
    reason?: string;
  }>;
}

export interface LocationStatsResponse {
  counts: Record<BangladeshLocationLevel | 'local_governments', number>;
  inactiveCount: number;
  unverifiedCount: number;
  sources: LocationDataSourceRecord[];
  coverageNotes: {
    verified_complete: string[];
    pending_official_import: string[];
  };
  supabaseTablesLive: boolean;
  generatedAt: string;
}

export interface LocationIntegrityReport {
  checkedRecords: number;
  duplicateBbsCodes: Array<{ bbs_code: string; count: number; names: string[] }>;
  duplicateSiblingNames: Array<{ parent_id: string | null; level: string; name_en: string; count: number }>;
  orphanParents: Array<{ id: string; level: string; name_en: string; missingParentId: string }>;
  unverifiedRecords: LocationRecord[];
}
