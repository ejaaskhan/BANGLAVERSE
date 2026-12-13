import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  BangladeshLocationLevel,
  LocationBranch,
  LocationDataSourceRecord,
  LocationImportLogRecord,
  LocationImportValidationReport,
  LocationIntegrityReport,
  LocationRecord,
  LocationSearchHit,
  LocationStatsResponse,
  ProfileLocationSelection,
} from '../src/types/location.ts';

const COMPILED_PATH = path.resolve('server/data/bangladesh_locations_compiled.json');
const OVERRIDES_PATH = path.resolve('server/data/admin_location_overrides.json');

export const ALL_LOCATION_LEVELS: BangladeshLocationLevel[] = [
  'division',
  'district',
  'upazila',
  'city_corporation',
  'municipality',
  'thana',
  'union',
  'ward',
  'mouza',
  'village',
  'mahalla',
  'locality',
];

const LEVEL_TO_TABLE: Record<BangladeshLocationLevel, string> = {
  division: 'divisions',
  district: 'districts',
  upazila: 'upazilas',
  city_corporation: 'city_corporations',
  municipality: 'municipalities',
  thana: 'thanas',
  union: 'unions',
  ward: 'wards',
  mouza: 'mouzas',
  village: 'villages',
  mahalla: 'mahallas',
  locality: 'localities',
};

function coerceLocationType(
  level: BangladeshLocationLevel,
  requested?: string | null,
  fallback?: 'rural' | 'urban' | 'both',
): 'rural' | 'urban' | 'both' {
  if (level === 'union' || level === 'mouza' || level === 'village') return 'rural';
  if (level === 'city_corporation' || level === 'municipality' || level === 'mahalla') return 'urban';
  if (level === 'ward') {
    if (requested === 'rural' || requested === 'urban') return requested;
    return fallback === 'urban' ? 'urban' : 'rural';
  }
  if (requested === 'rural' || requested === 'urban' || requested === 'both') return requested;
  if (fallback) return fallback;
  if (level === 'upazila') return 'rural';
  if (level === 'thana') return 'urban';
  return 'both';
}

const VALID_PARENT_LEVELS: Record<BangladeshLocationLevel, BangladeshLocationLevel[]> = {
  division: [],
  district: ['division'],
  upazila: ['district'],
  city_corporation: ['district'],
  municipality: ['district', 'upazila'],
  thana: ['city_corporation', 'municipality', 'district'],
  union: ['upazila'],
  ward: ['union', 'municipality', 'city_corporation', 'thana'],
  mouza: ['union', 'ward'],
  village: ['union', 'ward', 'mouza'],
  mahalla: ['ward', 'thana', 'city_corporation', 'municipality'],
  locality: ['ward', 'thana', 'union', 'municipality', 'city_corporation', 'upazila', 'district'],
};

interface CompiledDatasetFile {
  generated_at: string;
  sources: LocationDataSourceRecord[];
  coverage_notes: {
    verified_complete: string[];
    pending_official_import: string[];
  };
  divisions: LocationRecord[];
  districts: LocationRecord[];
  upazilas: LocationRecord[];
  city_corporations: LocationRecord[];
  municipalities: LocationRecord[];
  thanas: LocationRecord[];
  unions: LocationRecord[];
  local_governments: Array<{
    id: string;
    lg_type: 'union' | 'municipality' | 'city_corporation';
    union_id: string | null;
    municipality_id: string | null;
    city_corporation_id: string | null;
  }>;
  wards: LocationRecord[];
  mouzas: LocationRecord[];
  villages: LocationRecord[];
  mahallas: LocationRecord[];
  localities: LocationRecord[];
}

interface AdminOverridesStore {
  added: LocationRecord[];
  updated: Record<string, Partial<LocationRecord>>;
  deletedIds: string[];
  importLogs: LocationImportLogRecord[];
}

interface LocationMemoryIndex {
  generatedAt: string;
  sources: LocationDataSourceRecord[];
  coverageNotes: { verified_complete: string[]; pending_official_import: string[] };
  byId: Map<string, LocationRecord>;
  byLevel: Map<BangladeshLocationLevel, LocationRecord[]>;
  byBbsCode: Map<string, LocationRecord>;
  lgIdByEntityId: Map<string, string>;
  importLogs: LocationImportLogRecord[];
}

let cachedIndex: LocationMemoryIndex | null = null; let supabaseOverlayRecords: LocationRecord[] = []; let supabaseOverlayLoadedAt = 0; let supabaseOverlayInFlight: Promise<void> | null = null;

function readOverrides(): AdminOverridesStore {
  try {
    if (fs.existsSync(OVERRIDES_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'));
      return {
        added: Array.isArray(parsed.added) ? parsed.added : [],
        updated: parsed.updated && typeof parsed.updated === 'object' ? parsed.updated : {},
        deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
        importLogs: Array.isArray(parsed.importLogs) ? parsed.importLogs : [],
      };
    }
  } catch {
    // ignore corrupt local override
  }
  return { added: [], updated: {}, deletedIds: [], importLogs: [] };
}

function writeOverrides(store: AdminOverridesStore): void {
  try { fs.mkdirSync(path.dirname(OVERRIDES_PATH), { recursive: true });
  fs.writeFileSync(OVERRIDES_PATH, JSON.stringify(store, null, 2)); } catch { /* Vercel serverless FS is ephemeral/read-only; Supabase is the source of truth */ }
}

function loadIndex(forceReload = false): LocationMemoryIndex {
  if (cachedIndex && !forceReload) return cachedIndex;

  const compiled = JSON.parse(fs.readFileSync(COMPILED_PATH, 'utf8')) as CompiledDatasetFile;
  const overrides = readOverrides();
  const deletedSet = new Set(overrides.deletedIds);

  const byId = new Map<string, LocationRecord>();
  const byLevel = new Map<BangladeshLocationLevel, LocationRecord[]>();
  const byBbsCode = new Map<string, LocationRecord>();
  const lgIdByEntityId = new Map<string, string>();

  for (const lvl of ALL_LOCATION_LEVELS) {
    byLevel.set(lvl, []);
  }

  for (const lg of compiled.local_governments || []) {
    if (lg.union_id) lgIdByEntityId.set(lg.union_id, lg.id);
    if (lg.municipality_id) lgIdByEntityId.set(lg.municipality_id, lg.id);
    if (lg.city_corporation_id) lgIdByEntityId.set(lg.city_corporation_id, lg.id);
  }

  const addRec = (raw: LocationRecord) => {
    if (deletedSet.has(raw.id)) return; const existingRec = byId.get(raw.id); if (existingRec) { const lvlList = byLevel.get(existingRec.administrative_level); if (lvlList) { const ix = lvlList.findIndex((r) => r.id === raw.id); if (ix >= 0) lvlList.splice(ix, 1); } }
    const patch = overrides.updated[raw.id];
    const rec: LocationRecord = patch ? { ...raw, ...patch, id: raw.id } : raw;
    byId.set(rec.id, rec);
    byLevel.get(rec.administrative_level)?.push(rec);
    if (rec.bbs_code) {
      byBbsCode.set(rec.bbs_code.toUpperCase(), rec);
    }
  };

  const levelArrays: Array<LocationRecord[]> = [
    compiled.divisions,
    compiled.districts,
    compiled.upazilas,
    compiled.city_corporations,
    compiled.municipalities,
    compiled.thanas,
    compiled.unions,
    compiled.wards,
    compiled.mouzas,
    compiled.villages,
    compiled.mahallas,
    compiled.localities,
  ];

  for (const arr of levelArrays) {
    for (const row of arr || []) addRec(row);
  }

  for (const addedRow of overrides.added) {
    addRec(addedRow);
  }

  for (const overlayRow of supabaseOverlayRecords) { addRec(overlayRow); } // Sort every level cleanly by English name (with numeric ward ordering for wards)
  for (const [lvl, list] of byLevel.entries()) {
    list.sort((a, b) => {
      if (lvl === 'ward') {
        const an = a.ward_number ?? 9999;
        const bn = b.ward_number ?? 9999;
        if (an !== bn) return an - bn;
      }
      return a.name_en.localeCompare(b.name_en);
    });
  }

  cachedIndex = {
    generatedAt: compiled.generated_at,
    sources: compiled.sources,
    coverageNotes: compiled.coverage_notes,
    byId,
    byLevel,
    byBbsCode,
    lgIdByEntityId,
    importLogs: overrides.importLogs,
  };
  return cachedIndex;
}

function normalizeQuery(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function matchesSearch(rec: LocationRecord, q: string): number {
  if (!q) return 1;
  const en = rec.name_en.toLowerCase();
  const bn = rec.name_bn.toLowerCase();
  const bbs = (rec.bbs_code || '').toLowerCase();
  const post = (rec.postcode || '').toLowerCase();
  const aliases = (rec.aliases || []).map((a) => a.toLowerCase());

  if (en === q || bn === q || bbs === q || post === q || aliases.includes(q)) return 100;
  if (
    en.startsWith(q) ||
    bn.startsWith(q) ||
    bbs.startsWith(q) ||
    aliases.some((a) => a.startsWith(q))
  ) {
    return 75;
  }
  if (
    en.includes(q) ||
    bn.includes(q) ||
    bbs.includes(q) ||
    post.includes(q) ||
    aliases.some((a) => a.includes(q))
  ) {
    return 40;
  }
  return 0;
}

function buildSelectionForRecord(
  idx: LocationMemoryIndex,
  rec: LocationRecord,
): {
  path_bn: string;
  path_en: string;
  branch: LocationBranch;
  selection: ProfileLocationSelection;
} {
  const chain: LocationRecord[] = [];
  const visited = new Set<string>();

  let division: LocationRecord | null = null;
  let district: LocationRecord | null = null;
  let upazila: LocationRecord | null = null;
  let cityCorp: LocationRecord | null = null;
  let municipality: LocationRecord | null = null;
  let thana: LocationRecord | null = null;
  let union: LocationRecord | null = null;
  let ward: LocationRecord | null = null;
  let mouza: LocationRecord | null = null;
  let village: LocationRecord | null = null;
  let mahalla: LocationRecord | null = null;
  let locality: LocationRecord | null = null;

  const assign = (node: LocationRecord | null | undefined) => {
    if (!node || visited.has(node.id)) return;
    visited.add(node.id);
    switch (node.administrative_level) {
      case 'division':
        division = node;
        break;
      case 'district':
        district = node;
        break;
      case 'upazila':
        upazila = node;
        break;
      case 'city_corporation':
        cityCorp = node;
        break;
      case 'municipality':
        municipality = node;
        break;
      case 'thana':
        thana = node;
        break;
      case 'union':
        union = node;
        break;
      case 'ward':
        ward = node;
        break;
      case 'mouza':
        mouza = node;
        break;
      case 'village':
        village = node;
        break;
      case 'mahalla':
        mahalla = node;
        break;
      case 'locality':
        locality = node;
        break;
    }
  };

  // Walk upward through both typed foreign keys and parent_id
  let cursor: LocationRecord | undefined = rec;
  let guard = 0;
  while (cursor && guard < 10) {
    guard++;
    assign(cursor);
    if (cursor.ward_id) assign(idx.byId.get(cursor.ward_id));
    if (cursor.mouza_id) assign(idx.byId.get(cursor.mouza_id));
    if (cursor.union_id) assign(idx.byId.get(cursor.union_id));
    if (cursor.thana_id) assign(idx.byId.get(cursor.thana_id));
    if (cursor.municipality_id) assign(idx.byId.get(cursor.municipality_id));
    if (cursor.city_corporation_id) assign(idx.byId.get(cursor.city_corporation_id));
    if (cursor.upazila_id) assign(idx.byId.get(cursor.upazila_id));
    if (cursor.district_id) assign(idx.byId.get(cursor.district_id));
    if (cursor.division_id) assign(idx.byId.get(cursor.division_id));

    cursor = cursor.parent_id ? idx.byId.get(cursor.parent_id) : undefined;
  }

  // Ensure division is populated from district
  if (district && !division && (district as LocationRecord).division_id) {
    assign(idx.byId.get((district as LocationRecord).division_id!));
  }

  const isUrban =
    Boolean(cityCorp || municipality || thana || mahalla) ||
    rec.location_type === 'urban';
  const branch: LocationBranch = isUrban ? 'urban' : 'rural';

  const orderedNodes = isUrban
    ? [division, district, cityCorp, municipality, thana, ward, mahalla, locality]
    : [division, district, upazila, union, ward, mouza, village, locality];

  for (const n of orderedNodes) {
    if (n) chain.push(n);
  }

  const path_bn = ['বাংলাদেশ', ...chain.map((n) => n.name_bn)].join(' → ');
  const path_en = ['Bangladesh', ...chain.map((n) => n.name_en)].join(' → ');

  // Address formatted smallest-to-largest for user profile display
  const addrBn = [...chain].reverse().map((n) => n.name_bn).join(', ');
  const addrEn = [...chain].reverse().map((n) => n.name_en).join(', ');

  const lgTargetId =
    (union as LocationRecord | null)?.id ||
    (municipality as LocationRecord | null)?.id ||
    (cityCorp as LocationRecord | null)?.id ||
    null;

  const selection: ProfileLocationSelection = {
    location_branch: branch,
    division_id: (division as LocationRecord | null)?.id || null,
    district_id: (district as LocationRecord | null)?.id || null,
    upazila_id: (upazila as LocationRecord | null)?.id || null,
    thana_id: (thana as LocationRecord | null)?.id || null,
    local_government_id: lgTargetId ? idx.lgIdByEntityId.get(lgTargetId) || null : null,
    union_id: (union as LocationRecord | null)?.id || null,
    municipality_id: (municipality as LocationRecord | null)?.id || null,
    city_corporation_id: (cityCorp as LocationRecord | null)?.id || null,
    ward_id: (ward as LocationRecord | null)?.id || null,
    mouza_id: (mouza as LocationRecord | null)?.id || null,
    village_id: (village as LocationRecord | null)?.id || null,
    mahalla_id: (mahalla as LocationRecord | null)?.id || null,
    locality_id: (locality as LocationRecord | null)?.id || null,
    formatted_address_bn: addrBn,
    formatted_address_en: addrEn,
  };

  return { path_bn, path_en, branch, selection };
}

export async function refreshSupabaseOverlay(
  supabaseAdmin?: SupabaseClient | null,
): Promise<void> {
  if (!supabaseAdmin) return;
  if (Date.now() - supabaseOverlayLoadedAt < 300000) return;
  if (supabaseOverlayInFlight) {
    if (supabaseOverlayLoadedAt > 0) return;
    return supabaseOverlayInFlight;
  }
  supabaseOverlayInFlight = (async () => {
    const tables: Array<{
      table: string;
      level: BangladeshLocationLevel;
      columns: string;
    }> = [
      {
        table: 'wards',
        level: 'ward',
        columns:
          'id,name_bn,name_en,aliases,union_id,municipality_id,city_corporation_id,thana_id,ward_number,bbs_code,location_type,is_active,verification_status,import_batch_id,last_verified_at',
      },
      {
        table: 'mouzas',
        level: 'mouza',
        columns:
          'id,name_bn,name_en,aliases,union_id,upazila_id,ward_id,bbs_code,location_type,is_active,verification_status,import_batch_id,last_verified_at',
      },
      {
        table: 'villages',
        level: 'village',
        columns:
          'id,name_bn,name_en,aliases,union_id,upazila_id,ward_id,mouza_id,bbs_code,location_type,is_active,verification_status,import_batch_id,last_verified_at',
      },
      {
        table: 'mahallas',
        level: 'mahalla',
        columns:
          'id,name_bn,name_en,aliases,ward_id,thana_id,city_corporation_id,municipality_id,bbs_code,location_type,is_active,verification_status,import_batch_id,last_verified_at',
      },
    ];
    const perTable: Array<{ level: BangladeshLocationLevel; rows: any[] }> = [];
    for (const { table, level, columns } of tables) {
      const { count, error: countError } = await supabaseAdmin
        .from(table)
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);
      if (countError) throw countError;
      const pages = Math.ceil((count ?? 0) / 1000);
      const rows: any[] = [];
      for (let i = 0; i < pages; i += 20) {
        const batch = await Promise.all(
          Array.from({ length: Math.min(20, pages - i) }, (_, j) => {
            const from = (i + j) * 1000;
            return supabaseAdmin
              .from(table)
              .select(columns)
              .eq('is_active', true)
              .order('id')
              .range(from, from + 999);
          }),
        );
        for (const { data, error } of batch) {
          if (error) throw error;
          if (data) rows.push(...(data as any[]));
        }
      }
      perTable.push({ level, rows });
    }
    const records: LocationRecord[] = [];
    for (const { level, rows } of perTable) {
      for (const row of rows) {
        const parentId =
          level === 'ward'
            ? row.union_id || row.municipality_id || row.city_corporation_id || row.thana_id || null
            : level === 'mahalla'
              ? row.ward_id || row.thana_id || row.city_corporation_id || row.municipality_id || null
              : row.mouza_id || row.ward_id || row.union_id || row.upazila_id || null;
        records.push({
          id: row.id,
          administrative_level: level,
          name_bn: row.name_bn,
          name_en: row.name_en,
          aliases: row.aliases ?? undefined,
          parent_id: parentId,
          division_id: row.division_id ?? null,
          district_id: row.district_id ?? null,
          upazila_id: row.upazila_id ?? null,
          city_corporation_id: row.city_corporation_id ?? null,
          municipality_id: row.municipality_id ?? null,
          thana_id: row.thana_id ?? null,
          union_id: row.union_id ?? null,
          ward_id: row.ward_id ?? null,
          mouza_id: row.mouza_id ?? null,
          branch: row.branch ?? undefined,
          bbs_code: row.bbs_code ?? null,
          postcode: row.postcode ?? null,
          ward_number: row.ward_number ?? null,
          location_type: row.location_type ?? null,
          is_active: row.is_active !== false,
          verification_status: row.verification_status ?? null,
          source_id: null,
          import_batch_id: row.import_batch_id ?? null,
          last_verified_at: row.last_verified_at ?? null,
        } as LocationRecord);
      }
    }
    supabaseOverlayRecords = records;
    supabaseOverlayLoadedAt = Date.now();
    cachedIndex = null;
  })()
    .catch(() => {
      // Keep the previous overlay data on any count/page error instead of
      // replacing it with partial results. A failed first load must not
      // stamp the 5-minute cache, so the next request retries; after a
      // successful load, stamp it to back off retries.
      if (supabaseOverlayLoadedAt > 0) supabaseOverlayLoadedAt = Date.now();
    })
    .finally(() => {
      supabaseOverlayInFlight = null;
    });
  if (supabaseOverlayLoadedAt > 0) return;
  return supabaseOverlayInFlight;
}

export async function getLocationStats(
  supabaseAdmin?: SupabaseClient | null,
): Promise<LocationStatsResponse> { await refreshSupabaseOverlay(supabaseAdmin);
  const idx = loadIndex();
  let supabaseTablesLive = false;

  if (supabaseAdmin) {
    try {
      const { count, error } = await supabaseAdmin
        .from('divisions')
        .select('id', { count: 'exact', head: true });
      if (!error && typeof count === 'number' && count > 0) {
        supabaseTablesLive = true;
      }
    } catch {
      supabaseTablesLive = false;
    }
  }

  let inactiveCount = 0;
  let unverifiedCount = 0;
  for (const rec of idx.byId.values()) {
    if (!rec.is_active) inactiveCount++;
    if (rec.verification_status !== 'verified') unverifiedCount++;
  }

  const counts = {
    division: idx.byLevel.get('division')?.length ?? 0,
    district: idx.byLevel.get('district')?.length ?? 0,
    upazila: idx.byLevel.get('upazila')?.length ?? 0,
    city_corporation: idx.byLevel.get('city_corporation')?.length ?? 0,
    municipality: idx.byLevel.get('municipality')?.length ?? 0,
    thana: idx.byLevel.get('thana')?.length ?? 0,
    union: idx.byLevel.get('union')?.length ?? 0,
    local_governments:
      (idx.byLevel.get('union')?.length ?? 0) +
      (idx.byLevel.get('municipality')?.length ?? 0) +
      (idx.byLevel.get('city_corporation')?.length ?? 0),
    ward: idx.byLevel.get('ward')?.length ?? 0,
    mouza: idx.byLevel.get('mouza')?.length ?? 0,
    village: idx.byLevel.get('village')?.length ?? 0,
    mahalla: idx.byLevel.get('mahalla')?.length ?? 0,
    locality: idx.byLevel.get('locality')?.length ?? 0,
  };

  return {
    counts,
    inactiveCount,
    unverifiedCount,
    sources: idx.sources,
    coverageNotes: idx.coverageNotes,
    supabaseTablesLive,
    generatedAt: idx.generatedAt,
  };
}

export function getLocationChildren(params: {
  level: BangladeshLocationLevel;
  parentId?: string | null;
  branch?: LocationBranch | null;
  search?: string;
  page?: number;
  pageSize?: number;
  includeInactive?: boolean;
}): {
  items: LocationRecord[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
} {
  const idx = loadIndex();
  const list = idx.byLevel.get(params.level) || [];
  const q = normalizeQuery(params.search || '');
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(200, Math.max(1, params.pageSize || 100));

  const filtered = list.filter((rec) => {
    if (!params.includeInactive && !rec.is_active) return false;
    if (params.parentId) {
      const pid = params.parentId;
      let matchParent = false;
      switch (params.level) {
        case 'district':
          matchParent = rec.division_id === pid || rec.parent_id === pid;
          break;
        case 'upazila':
          matchParent = rec.district_id === pid || rec.parent_id === pid;
          break;
        case 'city_corporation':
          matchParent = rec.district_id === pid || rec.parent_id === pid;
          break;
        case 'municipality':
          matchParent =
            rec.district_id === pid || rec.upazila_id === pid || rec.parent_id === pid;
          break;
        case 'thana':
          matchParent =
            rec.city_corporation_id === pid ||
            rec.municipality_id === pid ||
            rec.district_id === pid ||
            rec.parent_id === pid;
          break;
        case 'union':
          matchParent = rec.upazila_id === pid || rec.parent_id === pid;
          break;
        case 'ward':
          matchParent =
            rec.thana_id === pid ||
            rec.union_id === pid ||
            rec.municipality_id === pid ||
            rec.city_corporation_id === pid ||
            rec.parent_id === pid;
          break;
        case 'mouza':
          matchParent = rec.ward_id === pid || rec.union_id === pid || rec.parent_id === pid;
          break;
        case 'village':
          matchParent =
            rec.ward_id === pid ||
            rec.mouza_id === pid ||
            rec.union_id === pid ||
            rec.parent_id === pid;
          break;
        case 'mahalla':
          matchParent =
            rec.ward_id === pid ||
            rec.thana_id === pid ||
            rec.municipality_id === pid ||
            rec.city_corporation_id === pid ||
            rec.parent_id === pid;
          break;
        case 'locality':
          matchParent =
            rec.ward_id === pid ||
            rec.thana_id === pid ||
            rec.union_id === pid ||
            rec.municipality_id === pid ||
            rec.city_corporation_id === pid ||
            rec.upazila_id === pid ||
            rec.district_id === pid ||
            rec.parent_id === pid;
          break;
        default:
          matchParent = rec.parent_id === pid;
      }
      if (!matchParent) return false;
    }

    if (params.branch) {
      if (params.branch === 'rural' && rec.location_type === 'urban') return false;
      if (params.branch === 'urban' && rec.location_type === 'rural') return false;
    }

    if (q && matchesSearch(rec, q) === 0) return false;
    return true;
  });

  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  return {
    items,
    total: filtered.length,
    page,
    pageSize,
    hasMore: start + items.length < filtered.length,
  };
}

export function getUrbanBodiesForDistrict(districtId: string): {
  cityCorporations: LocationRecord[];
  municipalities: LocationRecord[];
  thanasCount: number;
} {
  const ccs = getLocationChildren({
    level: 'city_corporation',
    parentId: districtId,
    pageSize: 50,
  }).items;
  const munis = getLocationChildren({
    level: 'municipality',
    parentId: districtId,
    pageSize: 100,
  }).items;
  const thanas = getLocationChildren({
    level: 'thana',
    parentId: districtId,
    pageSize: 100,
  }).total;

  return {
    cityCorporations: ccs,
    municipalities: munis,
    thanasCount: thanas,
  };
}

export function searchLocations(params: {
  q: string;
  level?: BangladeshLocationLevel | 'all';
  branch?: LocationBranch | 'all';
  page?: number;
  pageSize?: number;
  includeInactive?: boolean;
}): {
  hits: LocationSearchHit[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
} {
  const idx = loadIndex();
  const q = normalizeQuery(params.q || '');
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize || 20));

  const levelsToScan =
    params.level && params.level !== 'all' ? [params.level] : ALL_LOCATION_LEVELS;

  const scored: Array<{ rec: LocationRecord; score: number }> = [];
  for (const lvl of levelsToScan) {
    const rows = idx.byLevel.get(lvl) || [];
    for (const rec of rows) {
      if (!params.includeInactive && !rec.is_active) continue;
      if (params.branch && params.branch !== 'all') {
        if (params.branch === 'rural' && rec.location_type === 'urban') continue;
        if (params.branch === 'urban' && rec.location_type === 'rural') continue;
      }
      const score = matchesSearch(rec, q);
      if (score > 0) {
        // Give slight priority to higher administrative tiers on tie
        const tierBoost = Math.max(0, 12 - ALL_LOCATION_LEVELS.indexOf(lvl));
        scored.push({ rec, score: score * 10 + tierBoost });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score || a.rec.name_en.localeCompare(b.rec.name_en));

  const start = (page - 1) * pageSize;
  const slice = scored.slice(start, start + pageSize);
  const hits: LocationSearchHit[] = slice.map(({ rec }) => {
    const resolved = buildSelectionForRecord(idx, rec);
    return {
      record: rec,
      path_bn: resolved.path_bn,
      path_en: resolved.path_en,
      branch: resolved.branch,
      selection: resolved.selection,
    };
  });

  return {
    hits,
    total: scored.length,
    page,
    pageSize,
    hasMore: start + slice.length < scored.length,
  };
}

export function resolveLocationById(id: string): LocationSearchHit | null {
  const idx = loadIndex();
  const rec = idx.byId.get(id);
  if (!rec) return null;
  const resolved = buildSelectionForRecord(idx, rec);
  return {
    record: rec,
    path_bn: resolved.path_bn,
    path_en: resolved.path_en,
    branch: resolved.branch,
    selection: resolved.selection,
  };
}

export function resolveSelectionSummary(selection: Partial<ProfileLocationSelection>): {
  valid: boolean;
  error?: string;
  normalized: ProfileLocationSelection;
} {
  const idx = loadIndex();
  // Pick deepest supplied ID
  const orderedKeys: Array<keyof ProfileLocationSelection> = [
    'village_id',
    'mouza_id',
    'mahalla_id',
    'locality_id',
    'ward_id',
    'union_id',
    'thana_id',
    'municipality_id',
    'city_corporation_id',
    'upazila_id',
    'district_id',
    'division_id',
  ];

  let deepest: LocationRecord | null = null;
  for (const key of orderedKeys) {
    const val = selection[key];
    if (typeof val === 'string' && val.trim()) {
      const found = idx.byId.get(val.trim());
      if (!found) {
        return {
          valid: false,
          error: `Unknown location reference for ${key}.`,
          normalized: {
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
          },
        };
      }
      if (!deepest) deepest = found;
    }
  }

  if (!deepest) {
    return {
      valid: true,
      normalized: {
        location_branch: selection.location_branch || null,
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
      },
    };
  }

  const resolved = buildSelectionForRecord(idx, deepest);
  return {
    valid: true,
    normalized: {
      ...resolved.selection,
      location_branch: selection.location_branch || resolved.branch,
    },
  };
}

// =============================================================================
// ADMIN CRUD, INTEGRITY DIAGNOSTICS, CSV/XLSX/JSON IMPORTER & ROLLBACK
// =============================================================================

function attachParentColumns(
  idx: LocationMemoryIndex,
  level: BangladeshLocationLevel,
  parent: LocationRecord | null,
): Partial<LocationRecord> {
  if (!parent) return { parent_id: null };
  const resolved = buildSelectionForRecord(idx, parent);
  const s = resolved.selection;
  return {
    parent_id: parent.id,
    division_id: s.division_id,
    district_id: level === 'division' ? null : s.district_id,
    upazila_id: s.upazila_id,
    city_corporation_id: s.city_corporation_id,
    municipality_id: s.municipality_id,
    thana_id: s.thana_id,
    union_id: s.union_id,
    ward_id: s.ward_id,
    mouza_id: s.mouza_id,
  };
}

export async function adminCreateLocation(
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
    import_batch_id?: string | null;
  },
  supabaseAdmin?: SupabaseClient | null,
): Promise<{ record?: LocationRecord; error?: string }> {
  const idx = loadIndex();
  const level = payload.administrative_level;
  if (!ALL_LOCATION_LEVELS.includes(level)) {
    return { error: `Unsupported administrative level: ${level}` };
  }

  const nameEn = payload.name_en.trim();
  const nameBn = payload.name_bn.trim();
  if (!nameEn || !nameBn) {
    return { error: 'Both Bengali (name_bn) and English (name_en) names are required.' };
  }

  const validParents = VALID_PARENT_LEVELS[level];
  let parent: LocationRecord | null = null;
  if (validParents.length > 0) {
    if (!payload.parent_id) {
      return { error: `A parent (${validParents.join(' / ')}) is required for ${level}.` };
    }
    parent = idx.byId.get(payload.parent_id) || null;
    if (!parent) {
      return { error: `Parent location ID ${payload.parent_id} was not found.` };
    }
    if (!validParents.includes(parent.administrative_level)) {
      return {
        error: `Invalid hierarchy: ${level} cannot belong directly to ${parent.administrative_level}. Allowed parents: ${validParents.join(', ')}.`,
      };
    }
  }

  const cleanBbs = payload.bbs_code ? payload.bbs_code.trim().toUpperCase() : null;
  if (cleanBbs && idx.byBbsCode.has(cleanBbs)) {
    return { error: `Duplicate BBS code detected: ${cleanBbs} already exists.` };
  }

  // Check duplicate sibling name
  const siblings = (idx.byLevel.get(level) || []).filter(
    (r) => r.parent_id === (parent?.id ?? null) && r.name_en.toLowerCase() === nameEn.toLowerCase(),
  );
  if (siblings.length > 0) {
    return { error: `Duplicate record: "${nameEn}" already exists under this parent.` };
  }

  const defaultLocType = coerceLocationType(
    level,
    payload.location_type,
    parent?.location_type === 'rural' ||
      parent?.location_type === 'urban' ||
      parent?.location_type === 'both'
      ? parent.location_type
      : undefined,
  );

  const now = new Date().toISOString();
  const record: LocationRecord = {
    id: crypto.randomUUID(),
    ...attachParentColumns(idx, level, parent),
    parent_id: parent?.id ?? null,
    name_bn: nameBn,
    name_en: nameEn,
    aliases: (payload.aliases || []).map((a) => a.trim()).filter(Boolean),
    bbs_code: cleanBbs,
    postcode: payload.postcode?.trim() || null,
    ward_number: typeof payload.ward_number === 'number' ? payload.ward_number : null,
    administrative_level: level,
    location_type: defaultLocType,
    is_active: true,
    verification_status: payload.verification_status || 'pending_review',
    source_id: null,
    import_batch_id: payload.import_batch_id || null,
    last_verified_at: now,
  };

  // Insert to Supabase first: only report success (and only add the local
  // override) once the database write has actually succeeded.
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from(LEVEL_TO_TABLE[level])
      .insert(buildSupabaseInsertRow(record));
    if (error) {
      return { error: 'Failed to create location in database: ' + error.message };
    }
  }
  // Persist to local server override store for immediate API visibility.
  const overrides = readOverrides();
  overrides.added.push(record);
  writeOverrides(overrides);
  loadIndex(true);
  return { record };
}

function buildSupabaseInsertRow(rec: LocationRecord): Record<string, unknown> {
  const base: Record<string, unknown> = {
    id: rec.id,
    name_bn: rec.name_bn,
    name_en: rec.name_en,
    aliases: rec.aliases,
    bbs_code: rec.bbs_code,
    location_type: coerceLocationType(rec.administrative_level, rec.location_type),
    import_batch_id: rec.import_batch_id ?? null,
    is_active: rec.is_active,
    verification_status: rec.verification_status,
    last_verified_at: rec.last_verified_at,
  };

  switch (rec.administrative_level) {
    case 'district':
      base.division_id = rec.division_id;
      break;
    case 'upazila':
    case 'city_corporation':
      base.district_id = rec.district_id;
      break;
    case 'municipality':
      base.district_id = rec.district_id;
      base.upazila_id = rec.upazila_id || null;
      break;
    case 'thana':
      base.district_id = rec.district_id;
      base.city_corporation_id = rec.city_corporation_id || null;
      base.municipality_id = rec.municipality_id || null;
      break;
    case 'union':
      base.upazila_id = rec.upazila_id;
      base.district_id = rec.district_id;
      break;
    case 'ward':
      base.union_id = rec.union_id || null;
      base.municipality_id = rec.municipality_id || null;
      base.city_corporation_id = rec.city_corporation_id || null;
      base.thana_id = rec.thana_id || null;
      base.ward_number = rec.ward_number ?? null;
      break;
    case 'mouza':
      base.union_id = rec.union_id;
      base.upazila_id = rec.upazila_id;
      base.ward_id = rec.ward_id || null;
      break;
    case 'village':
      base.union_id = rec.union_id;
      base.upazila_id = rec.upazila_id;
      base.ward_id = rec.ward_id || null;
      base.mouza_id = rec.mouza_id || null;
      break;
    case 'mahalla':
      base.ward_id = rec.ward_id || null;
      base.thana_id = rec.thana_id || null;
      base.city_corporation_id = rec.city_corporation_id || null;
      base.municipality_id = rec.municipality_id || null;
      break;
    case 'locality':
      base.district_id = rec.district_id;
      base.upazila_id = rec.upazila_id || null;
      base.union_id = rec.union_id || null;
      base.city_corporation_id = rec.city_corporation_id || null;
      base.municipality_id = rec.municipality_id || null;
      base.thana_id = rec.thana_id || null;
      base.ward_id = rec.ward_id || null;
      base.postcode = rec.postcode || '';
      break;
  }

  return base;
}

export async function adminUpdateLocation(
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
  supabaseAdmin?: SupabaseClient | null,
): Promise<{ record?: LocationRecord; error?: string }> {
  const idx = loadIndex();
  const existing = idx.byId.get(id);
  if (!existing) return { error: 'Location record not found.' };

  const nextPatch: Partial<LocationRecord> = {};
  if (typeof patch.name_bn === 'string' && patch.name_bn.trim()) nextPatch.name_bn = patch.name_bn.trim();
  if (typeof patch.name_en === 'string' && patch.name_en.trim()) nextPatch.name_en = patch.name_en.trim();
  if (Array.isArray(patch.aliases)) nextPatch.aliases = patch.aliases.map((a) => a.trim()).filter(Boolean);
  if (typeof patch.is_active === 'boolean') nextPatch.is_active = patch.is_active;
  if (patch.verification_status) {
    nextPatch.verification_status = patch.verification_status;
    if (patch.verification_status === 'verified') {
      nextPatch.last_verified_at = new Date().toISOString();
    }
  }
  if (patch.bbs_code !== undefined) {
    const cleanBbs = patch.bbs_code ? patch.bbs_code.trim().toUpperCase() : null;
    if (cleanBbs) {
      const conflict = idx.byBbsCode.get(cleanBbs);
      if (conflict && conflict.id !== id) {
        return { error: `BBS code ${cleanBbs} is already assigned to ${conflict.name_en}.` };
      }
    }
    nextPatch.bbs_code = cleanBbs;
  }
  if (patch.parent_id !== undefined && patch.parent_id !== existing.parent_id) {
    const validParents = VALID_PARENT_LEVELS[existing.administrative_level];
    if (validParents.length > 0) {
      const nextParent = patch.parent_id ? idx.byId.get(patch.parent_id) : null;
      if (!nextParent || !validParents.includes(nextParent.administrative_level)) {
        return {
          error: `Invalid parent reassignment. Allowed parent levels: ${validParents.join(', ')}.`,
        };
      }
      Object.assign(nextPatch, attachParentColumns(idx, existing.administrative_level, nextParent));
    }
  }

  const updated: LocationRecord = { ...existing, ...nextPatch };
  updated.location_type = coerceLocationType(
    existing.administrative_level,
    updated.location_type,
  );
  // Upsert the full row (including parent FK columns via
  // buildSupabaseInsertRow) so parent reassignment persists, and only
  // report success once the database write has actually succeeded.
  if (supabaseAdmin) {
    const table = LEVEL_TO_TABLE[existing.administrative_level];
    const { error } = await supabaseAdmin
      .from(table)
      .upsert(buildSupabaseInsertRow(updated));
    if (error) {
      return { error: 'Failed to update location in database: ' + error.message };
    }
  }
  const overrides = readOverrides();
  overrides.updated[id] = {
    ...(overrides.updated[id] || {}),
    ...nextPatch,
    location_type: updated.location_type,
  };
  writeOverrides(overrides);
  const freshIdx = loadIndex(true);
  return { record: freshIdx.byId.get(id) ?? updated };
}

export function runIntegrityDiagnostics(): LocationIntegrityReport {
  const idx = loadIndex();
  const bbsMap = new Map<string, string[]>();
  const siblingMap = new Map<string, { parent_id: string | null; level: string; name_en: string; count: number }>();
  const orphanParents: LocationIntegrityReport['orphanParents'] = [];
  const unverifiedRecords: LocationRecord[] = [];

  for (const rec of idx.byId.values()) {
    if (rec.bbs_code) {
      const k = rec.bbs_code.toUpperCase();
      const arr = bbsMap.get(k) || [];
      arr.push(`${rec.name_en} (${rec.administrative_level})`);
      bbsMap.set(k, arr);
    }

    const sibKey = `${rec.administrative_level}|${rec.parent_id || 'root'}|${rec.name_en.toLowerCase()}`;
    const existingSib = siblingMap.get(sibKey);
    if (existingSib) {
      existingSib.count++;
    } else {
      siblingMap.set(sibKey, {
        parent_id: rec.parent_id,
        level: rec.administrative_level,
        name_en: rec.name_en,
        count: 1,
      });
    }

    if (rec.parent_id && !idx.byId.has(rec.parent_id)) {
      orphanParents.push({
        id: rec.id,
        level: rec.administrative_level,
        name_en: rec.name_en,
        missingParentId: rec.parent_id,
      });
    }

    if (rec.verification_status !== 'verified') {
      unverifiedRecords.push(rec);
    }
  }

  const duplicateBbsCodes = Array.from(bbsMap.entries())
    .filter(([, names]) => names.length > 1)
    .map(([bbs_code, names]) => ({ bbs_code, count: names.length, names }))
    .slice(0, 50);

  const duplicateSiblingNames = Array.from(siblingMap.values())
    .filter((x) => x.count > 1)
    .slice(0, 50);

  return {
    checkedRecords: idx.byId.size,
    duplicateBbsCodes,
    duplicateSiblingNames,
    orphanParents: orphanParents.slice(0, 50),
    unverifiedRecords: unverifiedRecords.slice(0, 100),
  };
}

// =============================================================================
// CSV / EXCEL (.XLSX) / JSON PARSING, VALIDATION, COMMIT & ROLLBACK
// =============================================================================

interface RawImportRow {
  rowNum: number;
  name_bn: string;
  name_en: string;
  bbs_code: string;
  parent_id: string;
  parent_bbs_code: string;
  parent_name_en: string;
  aliases: string[];
  location_type: string;
  verification_status: string;
  ward_number: number | null;
  postcode: string;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function normalizeRawRow(obj: Record<string, unknown>, rowNum: number): RawImportRow {
  const pick = (...keys: string[]) => {
    for (const k of keys) {
      const val = obj[k];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        return String(val).trim();
      }
    }
    return '';
  };

  const aliasStr = pick('aliases', 'alias', 'alt_names');
  const aliases = Array.isArray(obj.aliases)
    ? obj.aliases.map((a) => String(a).trim()).filter(Boolean)
    : aliasStr
    ? aliasStr.split(/[;|]/).map((a) => a.trim()).filter(Boolean)
    : [];

  const wardRaw = pick('ward_number', 'ward_no');
  const wardNum = wardRaw && /^\d+$/.test(wardRaw) ? Number(wardRaw) : null;

  return {
    rowNum,
    name_bn: pick('name_bn', 'bn_name', 'bengali_name'),
    name_en: pick('name_en', 'name', 'english_name'),
    bbs_code: pick('bbs_code', 'pcode', 'code', 'geocode'),
    parent_id: pick('parent_id'),
    parent_bbs_code: pick('parent_bbs_code', 'parent_pcode', 'parent_code'),
    parent_name_en: pick('parent_name_en', 'parent_name'),
    aliases,
    location_type: pick('location_type', 'type').toLowerCase(),
    verification_status: pick('verification_status').toLowerCase(),
    ward_number: wardNum,
    postcode: pick('postcode', 'postal_code'),
  };
}

async function parseImportPayload(params: {
  fileFormat: 'csv' | 'xlsx' | 'json';
  contentBase64?: string;
  textContent?: string;
}): Promise<RawImportRow[]> {
  if (params.fileFormat === 'json') {
    const rawText =
      params.textContent ??
      Buffer.from(params.contentBase64 || '', 'base64').toString('utf8');
    const parsed = JSON.parse(rawText);
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.data)
      ? parsed.data
      : Array.isArray(parsed?.rows)
      ? parsed.rows
      : [];
    return arr.slice(0, 10_000).map((item: Record<string, unknown>, i: number) =>
      normalizeRawRow(item || {}, i + 1),
    );
  }

  if (params.fileFormat === 'csv') {
    const rawText =
      params.textContent ??
      Buffer.from(params.contentBase64 || '', 'base64').toString('utf8');
    const lines = rawText
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0);
    if (lines.length < 2) return [];
    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
    const rows: RawImportRow[] = [];
    for (let i = 1; i < Math.min(lines.length, 10_001); i++) {
      const cells = parseCsvLine(lines[i]);
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = cells[idx] ?? '';
      });
      rows.push(normalizeRawRow(obj, i + 1));
    }
    return rows;
  }

  // Excel .xlsx via ExcelJS
  const buffer = Buffer.from(params.contentBase64 || '', 'base64');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws || ws.rowCount < 2) return [];

  const headerVals = ws.getRow(1).values;
  const headers: string[] = Array.isArray(headerVals)
    ? headerVals.map((v) => String(v ?? '').toLowerCase().trim())
    : [];

  const rows: RawImportRow[] = [];
  const maxRow = Math.min(ws.rowCount, 10_001);
  for (let r = 2; r <= maxRow; r++) {
    const rowVals = ws.getRow(r).values;
    if (!Array.isArray(rowVals)) continue;
    const obj: Record<string, unknown> = {};
    for (let c = 1; c < headers.length; c++) {
      const h = headers[c];
      if (!h) continue;
      const cellVal = rowVals[c];
      obj[h] =
        cellVal && typeof cellVal === 'object' && 'text' in cellVal
          ? (cellVal as { text: unknown }).text
          : cellVal;
    }
    rows.push(normalizeRawRow(obj, r));
  }
  return rows;
}

function resolveImportParent(
  idx: LocationMemoryIndex,
  targetLevel: BangladeshLocationLevel,
  row: RawImportRow,
  parentNameMaps: Map<BangladeshLocationLevel, Map<string, LocationRecord>>,
): { parent: LocationRecord | null; errorType?: 'missing_parent' | 'invalid_hierarchy'; reason?: string } {
  const allowedLevels = VALID_PARENT_LEVELS[targetLevel];
  if (allowedLevels.length === 0) {
    return { parent: null };
  }

  let candidate: LocationRecord | undefined;
  if (row.parent_id) {
    candidate = idx.byId.get(row.parent_id);
  } else if (row.parent_bbs_code) {
    candidate = idx.byBbsCode.get(row.parent_bbs_code.toUpperCase());
  } else if (row.parent_name_en) {
    const q = row.parent_name_en.toLowerCase();
    for (const lvl of allowedLevels) {
      const found = parentNameMaps.get(lvl)?.get(q);
      if (found) {
        candidate = found;
        break;
      }
    }
  }

  if (!candidate) {
    return {
      parent: null,
      errorType: 'missing_parent',
      reason: `Parent not found (provide parent_id, parent_bbs_code, or parent_name_en matching ${allowedLevels.join('/')}).`,
    };
  }

  if (!allowedLevels.includes(candidate.administrative_level)) {
    return {
      parent: null,
      errorType: 'invalid_hierarchy',
      reason: `Invalid hierarchy: ${targetLevel} cannot attach to ${candidate.administrative_level} (${candidate.name_en}).`,
    };
  }

  return { parent: candidate };
}

export async function validateLocationImport(params: {
  fileName: string;
  fileFormat: 'csv' | 'xlsx' | 'json';
  targetLevel: BangladeshLocationLevel;
  contentBase64?: string;
  textContent?: string;
}): Promise<{
  report: LocationImportValidationReport;
  validPrepared: Array<{ row: RawImportRow; parent: LocationRecord | null }>;
}> {
  const idx = loadIndex();
  const parsedRows = await parseImportPayload(params);

  let validRows = 0;
  let duplicateRows = 0;
  let missingParentRows = 0;
  let invalidHierarchyRows = 0;
  let invalidFieldRows = 0;

  const errors: LocationImportValidationReport['errors'] = [];
  const preview: LocationImportValidationReport['preview'] = [];
  const validPrepared: Array<{ row: RawImportRow; parent: LocationRecord | null }> = [];

  const seenInFileKey = new Set<string>();
  const seenInFileBbs = new Set<string>();
  // Prebuilt lookup structures so per-row validation is O(1) instead of
  // scanning the full sibling / parent lists for every import row.
  const existingSiblingKeys = new Set<string>(
    (idx.byLevel.get(params.targetLevel) || []).map(
      (r) => `${r.parent_id}|${r.name_en.toLowerCase()}`,
    ),
  );
  const parentNameMaps = new Map<
    BangladeshLocationLevel,
    Map<string, LocationRecord>
  >();
  for (const lvl of VALID_PARENT_LEVELS[params.targetLevel]) {
    const byName = new Map<string, LocationRecord>();
    for (const r of idx.byLevel.get(lvl) || []) {
      // First record in list order wins for a given name, matching the
      // previous .find() semantics across name_en, name_bn and aliases.
      for (const name of [r.name_en, r.name_bn, ...(r.aliases ?? [])]) {
        const key = name.toLowerCase();
        if (!byName.has(key)) byName.set(key, r);
      }
    }
    parentNameMaps.set(lvl, byName);
  }

  for (const row of parsedRows) {
    if (!row.name_en || !row.name_bn) {
      invalidFieldRows++;
      const reason = 'Both name_bn and name_en are required.';
      if (errors.length < 100) errors.push({ row: row.rowNum, name: row.name_en || '(empty)', reason });
      if (preview.length < 25) {
        preview.push({
          row: row.rowNum,
          name_bn: row.name_bn,
          name_en: row.name_en,
          bbs_code: row.bbs_code || null,
          parent_label: row.parent_bbs_code || row.parent_name_en || '—',
          status: 'error',
          reason,
        });
      }
      continue;
    }

    const parentCheck = resolveImportParent(
      idx,
      params.targetLevel,
      row,
      parentNameMaps,
    );
    if (parentCheck.errorType) {
      if (parentCheck.errorType === 'missing_parent') missingParentRows++;
      else invalidHierarchyRows++;
      const reason = parentCheck.reason || 'Parent validation failed.';
      if (errors.length < 100) errors.push({ row: row.rowNum, name: row.name_en, reason });
      if (preview.length < 25) {
        preview.push({
          row: row.rowNum,
          name_bn: row.name_bn,
          name_en: row.name_en,
          bbs_code: row.bbs_code || null,
          parent_label: row.parent_bbs_code || row.parent_name_en || 'Missing',
          status: 'error',
          reason,
        });
      }
      continue;
    }

    const parentId = parentCheck.parent?.id ?? 'root';
    const dupKey = `${parentId}|${row.name_en.toLowerCase()}`;
    const bbsUpper = row.bbs_code ? row.bbs_code.toUpperCase() : '';

    const existsInDb =
      (bbsUpper && idx.byBbsCode.has(bbsUpper)) ||
      existingSiblingKeys.has(
        `${parentCheck.parent?.id ?? null}|${row.name_en.toLowerCase()}`,
      );

    if (existsInDb || seenInFileKey.has(dupKey) || (bbsUpper && seenInFileBbs.has(bbsUpper))) {
      duplicateRows++;
      const reason = existsInDb
        ? 'Already exists in master database (skipped).'
        : 'Duplicate row inside uploaded file (skipped).';
      if (preview.length < 25) {
        preview.push({
          row: row.rowNum,
          name_bn: row.name_bn,
          name_en: row.name_en,
          bbs_code: bbsUpper || null,
          parent_label: parentCheck.parent ? `${parentCheck.parent.name_en} (${parentCheck.parent.bbs_code || ''})` : 'Bangladesh',
          status: 'duplicate',
          reason,
        });
      }
      continue;
    }

    seenInFileKey.add(dupKey);
    if (bbsUpper) seenInFileBbs.add(bbsUpper);
    validRows++;
    validPrepared.push({ row, parent: parentCheck.parent });

    if (preview.length < 25) {
      preview.push({
        row: row.rowNum,
        name_bn: row.name_bn,
        name_en: row.name_en,
        bbs_code: bbsUpper || null,
        parent_label: parentCheck.parent ? `${parentCheck.parent.name_en}` : 'Bangladesh',
        status: 'valid',
      });
    }
  }

  return {
    report: {
      fileName: params.fileName,
      fileFormat: params.fileFormat,
      targetLevel: params.targetLevel,
      totalRows: parsedRows.length,
      validRows,
      duplicateRows,
      missingParentRows,
      invalidHierarchyRows,
      invalidFieldRows,
      errors,
      preview,
    },
    validPrepared,
  };
}

export async function commitLocationImport(
  params: {
    fileName: string;
    fileFormat: 'csv' | 'xlsx' | 'json';
    targetLevel: BangladeshLocationLevel;
    contentBase64?: string;
    textContent?: string;
    actorEmail: string;
  },
  supabaseAdmin?: SupabaseClient | null,
): Promise<{
  log: LocationImportLogRecord;
  report: LocationImportValidationReport;
  error?: string;
}> {
  const { report, validPrepared } = await validateLocationImport(params);
  const idx = loadIndex();
  const batchId = crypto.randomUUID();
  const batchCode = `IMP-${Date.now()}`;
  const now = new Date().toISOString();

  const overrides = readOverrides();
  const newRecords: LocationRecord[] = [];

  for (const { row, parent } of validPrepared) {
    const defaultLocType = coerceLocationType(
      params.targetLevel,
      row.location_type,
      parent?.location_type === 'rural' || parent?.location_type === 'urban'
        ? parent.location_type
        : undefined,
    );

    const verificationStatus: 'verified' | 'pending_review' | 'unverified' =
      row.verification_status === 'verified' ||
      row.verification_status === 'pending_review' ||
      row.verification_status === 'unverified'
        ? row.verification_status
        : 'verified';

    const rec: LocationRecord = {
      id: crypto.randomUUID(),
      ...attachParentColumns(idx, params.targetLevel, parent),
      parent_id: parent?.id ?? null,
      name_bn: row.name_bn,
      name_en: row.name_en,
      aliases: row.aliases,
      bbs_code: row.bbs_code ? row.bbs_code.toUpperCase() : null,
      postcode: row.postcode || null,
      ward_number: row.ward_number,
      administrative_level: params.targetLevel,
      location_type: defaultLocType,
      is_active: true,
      verification_status: verificationStatus,
      source_id: null,
      import_batch_id: batchId,
      last_verified_at: now,
    };

    newRecords.push(rec);
    // Added to local overrides only after the database insert succeeds.
  }

  const log: LocationImportLogRecord = {
    id: batchId,
    batch_code: batchCode,
    file_name: params.fileName,
    file_format: params.fileFormat,
    target_level: params.targetLevel,
    actor_email: params.actorEmail,
    total_rows: report.totalRows,
    inserted_count: 0,
    updated_count: 0,
    skipped_duplicates: report.duplicateRows,
    error_count:
      report.missingParentRows +
      report.invalidHierarchyRows +
      report.invalidFieldRows,
    status: 'failed',
    validation_summary: {
      missingParents: report.missingParentRows,
      invalidHierarchy: report.invalidHierarchyRows,
      duplicates: report.duplicateRows,
      sampleErrors: report.errors.slice(0, 20).map((e) => ({
        row: e.row,
        reason: e.reason,
      })),
    },
    rolled_back_at: null,
    created_at: now,
  };

  let insertedCount = 0;
  let commitError: string | undefined;
  if (supabaseAdmin) {
    // The import log row must exist first: imported rows reference it via
    // import_batch_id. It starts as 'failed' with inserted_count 0 and is
    // updated to the truthful final status/count once batches finish.
    const { error: logError } = await supabaseAdmin
      .from('location_import_logs')
      .insert({
        id: batchId,
        batch_code: batchCode,
        file_name: params.fileName,
        file_format: params.fileFormat,
        target_level: params.targetLevel,
        actor_email: params.actorEmail,
        total_rows: report.totalRows,
        inserted_count: 0,
        skipped_duplicates: report.duplicateRows,
        error_count: log.error_count,
        status: 'failed',
        validation_summary: log.validation_summary,
      });
    if (logError) {
      commitError =
        'Failed to create import log in database: ' + logError.message;
    } else {
      const table = LEVEL_TO_TABLE[params.targetLevel];
      for (let i = 0; i < newRecords.length; i += 200) {
        const batch = newRecords
          .slice(i, i + 200)
          .map((rec) => buildSupabaseInsertRow(rec));
        const { error } = await supabaseAdmin.from(table).insert(batch);
        if (error) {
          commitError =
            'Failed to insert import batch into database: ' + error.message;
          break;
        }
        insertedCount += batch.length;
      }
      const { error: logUpdateError } = await supabaseAdmin
        .from('location_import_logs')
        .update({
          status: commitError ? 'failed' : 'committed',
          inserted_count: insertedCount,
          error_count: log.error_count,
        })
        .eq('id', batchId);
      if (logUpdateError && !commitError) {
        commitError =
          'Failed to update import log in database: ' +
          logUpdateError.message;
      }
    }
  } else {
    insertedCount = newRecords.length;
  }

  log.inserted_count = insertedCount;
  log.status = commitError ? 'failed' : 'committed';
  overrides.added.push(...newRecords.slice(0, insertedCount));
  overrides.importLogs.unshift(log);
  writeOverrides(overrides);
  loadIndex(true);

  return commitError ? { log, report, error: commitError } : { log, report };
}

function mapLocationImportLogRow(row: any): LocationImportLogRecord {
  const summary = row.validation_summary ?? {};
  return {
    id: row.id,
    batch_code: row.batch_code ?? row.id,
    file_name: row.file_name ?? '',
    file_format: row.file_format ?? 'csv',
    target_level: row.target_level,
    actor_email: row.actor_email ?? '',
    total_rows: row.total_rows ?? 0,
    inserted_count: row.inserted_count ?? 0,
    updated_count: row.updated_count ?? 0,
    skipped_duplicates: row.skipped_duplicates ?? 0,
    error_count: row.error_count ?? 0,
    status: row.status,
    validation_summary: {
      missingParents:
        summary.missingParents ?? summary.missingParentRows ?? 0,
      invalidHierarchy:
        summary.invalidHierarchy ?? summary.invalidHierarchyRows ?? 0,
      duplicates:
        summary.duplicates ??
        summary.duplicateRows ??
        row.skipped_duplicates ??
        0,
      sampleErrors: Array.isArray(summary.sampleErrors)
        ? summary.sampleErrors
        : Array.isArray(summary.errors)
          ? summary.errors
              .slice(0, 20)
              .map((e: any) => ({ row: e.row, reason: e.reason }))
          : [],
    },
    rolled_back_at: row.rolled_back_at ?? null,
    created_at: row.created_at,
  };
}

export async function rollbackLocationImportBatch(
  batchId: string,
  supabaseAdmin?: SupabaseClient | null,
): Promise<{ ok: boolean; removedCount: number; error?: string }> {
  const overrides = readOverrides();
  const fileLog = overrides.importLogs.find((l) => l.id === batchId);
  let supabaseLog: LocationImportLogRecord | null = null;
  if (!fileLog && supabaseAdmin) {
    // In production the batch may only exist in Supabase (the local file
    // store is ephemeral), so look it up there before giving up.
    const { data, error } = await supabaseAdmin
      .from('location_import_logs')
      .select('*')
      .eq('id', batchId)
      .maybeSingle();
    if (error) {
      return {
        ok: false,
        removedCount: 0,
        error: 'Failed to look up import batch in database: ' + error.message,
      };
    }
    if (data) supabaseLog = mapLocationImportLogRow(data);
  }
  const log = fileLog ?? supabaseLog;
  if (!log) return { ok: false, removedCount: 0, error: 'Import batch not found.' };
  if (log.status === 'rolled_back') {
    return {
      ok: false,
      removedCount: 0,
      error: 'This import batch has already been rolled back.',
    };
  }

  let removedCount = 0;
  if (supabaseAdmin) {
    const table = LEVEL_TO_TABLE[log.target_level];
    const { data: deleted, error: deleteError } = await supabaseAdmin
      .from(table)
      .delete()
      .eq('import_batch_id', batchId)
      .select('id');
    if (deleteError) {
      return {
        ok: false,
        removedCount: 0,
        error:
          'Failed to delete imported rows from database: ' +
          deleteError.message,
      };
    }
    removedCount = deleted?.length ?? 0;
    const rolledBackAt = new Date().toISOString();
    const { error: logError } = await supabaseAdmin
      .from('location_import_logs')
      .update({ status: 'rolled_back', rolled_back_at: rolledBackAt })
      .eq('id', batchId);
    if (logError) {
      return {
        ok: false,
        removedCount,
        error:
          'Imported rows were deleted but failed to update import log in database: ' +
          logError.message,
      };
    }
    log.rolled_back_at = rolledBackAt;
  }

  const before = overrides.added.length;
  overrides.added = overrides.added.filter((r) => r.import_batch_id !== batchId);
  const localRemovedCount = before - overrides.added.length;
  removedCount = Math.max(removedCount, localRemovedCount);
  log.status = 'rolled_back';
  if (!log.rolled_back_at) log.rolled_back_at = new Date().toISOString();
  if (!fileLog) overrides.importLogs.unshift(log);
  writeOverrides(overrides);
  loadIndex(true);

  if (supabaseAdmin) {
    // Invalidate and reload the overlay so rolled-back rows disappear
    // from the API immediately instead of lingering in the 5-minute cache.
    supabaseOverlayLoadedAt = 0;
    await refreshSupabaseOverlay(supabaseAdmin);
    loadIndex(true);
  }

  return { ok: true, removedCount };
}

export function getImportLogs(): LocationImportLogRecord[] {
  return loadIndex().importLogs;
}

export async function listLocationImportLogs(
  supabaseAdmin?: SupabaseClient | null,
): Promise<LocationImportLogRecord[]> {
  const fileLogs = getImportLogs();
  if (!supabaseAdmin) return fileLogs;
  const { data, error } = await supabaseAdmin
    .from('location_import_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error || !data) return fileLogs;
  const merged = new Map<string, LocationImportLogRecord>();
  for (const row of data) {
    const log = mapLocationImportLogRow(row);
    merged.set(log.id, log);
  }
  for (const log of fileLogs) {
    if (!merged.has(log.id)) merged.set(log.id, log);
  }
  return [...merged.values()].sort((a, b) =>
    (b.created_at || '').localeCompare(a.created_at || ''),
  );
}

export function buildImportTemplateCsv(level: BangladeshLocationLevel): string {
  const examples: Partial<Record<BangladeshLocationLevel, string>> = {
    village:
      'নাম বাংলা (যেমন: কাকড়াজান),Kakrajan Village (Replace with Official BBS Village),BD3093850101,BD30938554,Kakrajan,"Kakrajan Gram",rural,verified,,',
    mouza:
      'মৌজার বাংলা নাম,Official BBS Mouza Name,BD309385001,BD30938554,Kakrajan,"",rural,verified,,',
    ward:
      'ওয়ার্ড নং-০১,Ward No-01,BD3093855401,BD30938554,Kakrajan,"Ward 1",rural,verified,1,',
    mahalla:
      'মহল্লার বাংলা নাম,Official BBS Mahalla Name,BD3026250101,BD30269501,Ward No-01,"",urban,verified,,',
  };
  const header =
    'name_bn,name_en,bbs_code,parent_bbs_code,parent_name_en,aliases,location_type,verification_status,ward_number,postcode';
  const sample =
    examples[level] ||
    'বাংলা নাম,English Name,BBS_CODE_OPTIONAL,PARENT_BBS_CODE,Parent English Name,"Alias 1;Alias 2",rural,pending_review,,';
  return `${header}\n${sample}\n`;
}
