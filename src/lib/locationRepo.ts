import type {
  BangladeshLocationLevel,
  LocationBranch,
  LocationImportLogRecord,
  LocationImportValidationReport,
  LocationIntegrityReport,
  LocationRecord,
  LocationSearchHit,
  LocationStatsResponse,
  ProfileLocationSelection,
} from '../types/location';

export interface PaginatedLocationsResponse {
  items: LocationRecord[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface UrbanBodiesResponse {
  cityCorporations: LocationRecord[];
  municipalities: LocationRecord[];
  thanasCount: number;
}

export interface LocationSearchResponse {
  hits: LocationSearchHit[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchLocationStats(): Promise<LocationStatsResponse> {
  const res = await fetch('/api/locations/stats');
  return parseJsonResponse<LocationStatsResponse>(res);
}

export async function fetchLocationChildren(params: {
  level: BangladeshLocationLevel;
  parentId?: string | null;
  branch?: LocationBranch | null;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedLocationsResponse> {
  const qs = new URLSearchParams();
  qs.set('level', params.level);
  if (params.parentId) qs.set('parentId', params.parentId);
  if (params.branch) qs.set('branch', params.branch);
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.page) qs.set('page', String(params.page));
  if (params.pageSize) qs.set('pageSize', String(params.pageSize));

  const res = await fetch(`/api/locations/children?${qs.toString()}`);
  return parseJsonResponse<PaginatedLocationsResponse>(res);
}

export async function fetchUrbanBodiesForDistrict(
  districtId: string,
): Promise<UrbanBodiesResponse> {
  const res = await fetch(`/api/locations/urban-bodies/${encodeURIComponent(districtId)}`);
  return parseJsonResponse<UrbanBodiesResponse>(res);
}

export async function searchBangladeshLocations(params: {
  q: string;
  level?: BangladeshLocationLevel | 'all';
  branch?: LocationBranch | 'all';
  page?: number;
  pageSize?: number;
}): Promise<LocationSearchResponse> {
  const qs = new URLSearchParams();
  qs.set('q', params.q);
  if (params.level && params.level !== 'all') qs.set('level', params.level);
  if (params.branch && params.branch !== 'all') qs.set('branch', params.branch);
  if (params.page) qs.set('page', String(params.page));
  if (params.pageSize) qs.set('pageSize', String(params.pageSize));

  const res = await fetch(`/api/locations/search?${qs.toString()}`);
  return parseJsonResponse<LocationSearchResponse>(res);
}

export async function resolveLocationNodeById(id: string): Promise<LocationSearchHit | null> {
  const res = await fetch(`/api/locations/resolve/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  return parseJsonResponse<LocationSearchHit>(res);
}

export async function resolveProfileLocationSelection(
  selection: Partial<ProfileLocationSelection>,
): Promise<{ valid: boolean; normalized: ProfileLocationSelection }> {
  const res = await fetch('/api/locations/resolve-selection', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(selection),
  });
  return parseJsonResponse<{ valid: boolean; normalized: ProfileLocationSelection }>(res);
}

export function getLocationTemplateDownloadUrl(level: BangladeshLocationLevel): string {
  return `/api/locations/template/${encodeURIComponent(level)}`;
}

// =============================================================================
// ADMIN-ONLY LOCATION MANAGEMENT ENDPOINTS (REQUIRES BEARER ACCESS TOKEN)
// =============================================================================

function buildAdminHeaders(accessToken?: string): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
}

export async function fetchAdminLocations(
  accessToken: string | undefined,
  params: {
    level: BangladeshLocationLevel;
    parentId?: string | null;
    search?: string;
    page?: number;
    pageSize?: number;
    includeInactive?: boolean;
  },
): Promise<PaginatedLocationsResponse> {
  const qs = new URLSearchParams();
  qs.set('level', params.level);
  if (params.parentId) qs.set('parentId', params.parentId);
  if (params.search?.trim()) qs.set('search', params.search.trim());
  qs.set('page', String(params.page || 1));
  qs.set('pageSize', String(params.pageSize || 20));
  qs.set('includeInactive', String(params.includeInactive ?? true));

  const res = await fetch(`/api/admin/locations?${qs.toString()}`, {
    headers: buildAdminHeaders(accessToken),
  });
  return parseJsonResponse<PaginatedLocationsResponse>(res);
}

export async function createAdminLocation(
  accessToken: string | undefined,
  payload: {
    administrative_level: BangladeshLocationLevel;
    parent_id: string | null;
    name_bn: string;
    name_en: string;
    aliases?: string[];
    bbs_code?: string | null;
    postcode?: string | null;
    ward_number?: number | null;
    location_type?: 'rural' | 'urban' | 'both';
    verification_status?: 'verified' | 'pending_review' | 'unverified';
  },
): Promise<{ record: LocationRecord }> {
  const res = await fetch('/api/admin/locations', {
    method: 'POST',
    headers: buildAdminHeaders(accessToken),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ record: LocationRecord }>(res);
}

export async function updateAdminLocation(
  accessToken: string | undefined,
  id: string,
  patch: {
    name_bn?: string;
    name_en?: string;
    aliases?: string[];
    bbs_code?: string | null;
    parent_id?: string | null;
    is_active?: boolean;
    verification_status?: 'verified' | 'pending_review' | 'unverified';
  },
): Promise<{ record: LocationRecord }> {
  const res = await fetch(`/api/admin/locations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildAdminHeaders(accessToken),
    body: JSON.stringify(patch),
  });
  return parseJsonResponse<{ record: LocationRecord }>(res);
}

export async function fetchAdminLocationIntegrity(
  accessToken: string | undefined,
): Promise<LocationIntegrityReport> {
  const res = await fetch('/api/admin/locations/integrity', {
    headers: buildAdminHeaders(accessToken),
  });
  return parseJsonResponse<LocationIntegrityReport>(res);
}

export async function fetchAdminLocationImportLogs(
  accessToken: string | undefined,
): Promise<{ logs: LocationImportLogRecord[] }> {
  const res = await fetch('/api/admin/locations/import-logs', {
    headers: buildAdminHeaders(accessToken),
  });
  return parseJsonResponse<{ logs: LocationImportLogRecord[] }>(res);
}

export async function validateAdminLocationImport(
  accessToken: string | undefined,
  payload: {
    fileName: string;
    fileFormat: 'csv' | 'xlsx' | 'json';
    targetLevel: BangladeshLocationLevel;
    contentBase64?: string;
    textContent?: string;
  },
): Promise<{ report: LocationImportValidationReport }> {
  const res = await fetch('/api/admin/locations/import/validate', {
    method: 'POST',
    headers: buildAdminHeaders(accessToken),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ report: LocationImportValidationReport }>(res);
}

export async function commitAdminLocationImport(
  accessToken: string | undefined,
  payload: {
    fileName: string;
    fileFormat: 'csv' | 'xlsx' | 'json';
    targetLevel: BangladeshLocationLevel;
    contentBase64?: string;
    textContent?: string;
  },
): Promise<{ log: LocationImportLogRecord; report: LocationImportValidationReport }> {
  const res = await fetch('/api/admin/locations/import/commit', {
    method: 'POST',
    headers: buildAdminHeaders(accessToken),
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{
    log: LocationImportLogRecord;
    report: LocationImportValidationReport;
  }>(res);
}

export async function rollbackAdminLocationImport(
  accessToken: string | undefined,
  batchId: string,
): Promise<{ ok: boolean; removedCount: number }> {
  const res = await fetch(
    `/api/admin/locations/import/rollback/${encodeURIComponent(batchId)}`,
    {
      method: 'POST',
      headers: buildAdminHeaders(accessToken),
    },
  );
  return parseJsonResponse<{ ok: boolean; removedCount: number }>(res);
}
