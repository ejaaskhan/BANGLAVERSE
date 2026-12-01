-- ============================================================================
-- BANGLAVERSE — Migration 6: GRAMVERSE Complete Bangladesh National Location DB
-- Normalized Rural & Urban Administrative Hierarchy + Audit + Profile Binding
-- ============================================================================
-- Non-destructive & idempotent: preserves Migrations 1–5 and existing tables.
-- ============================================================================

-- 1. Location data provenance & import governance tables
CREATE TABLE IF NOT EXISTS public.location_data_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  authority TEXT NOT NULL,
  source_url TEXT NOT NULL DEFAULT '',
  license TEXT NOT NULL DEFAULT '',
  dataset_version TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  is_official BOOLEAN NOT NULL DEFAULT TRUE,
  last_synced_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.location_import_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code TEXT UNIQUE NOT NULL,
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  imported_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL DEFAULT '',
  file_name TEXT NOT NULL DEFAULT '',
  file_format TEXT NOT NULL DEFAULT 'json'
    CHECK (file_format IN ('csv', 'xlsx', 'json', 'sql_seed')),
  target_level TEXT NOT NULL,
  total_rows INTEGER NOT NULL DEFAULT 0,
  inserted_count INTEGER NOT NULL DEFAULT 0,
  updated_count INTEGER NOT NULL DEFAULT 0,
  skipped_duplicates INTEGER NOT NULL DEFAULT 0,
  error_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'validated'
    CHECK (status IN ('validated', 'committed', 'failed', 'rolled_back')),
  validation_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  rolled_back_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_location_import_logs_created
  ON public.location_import_logs (created_at DESC);

-- 2. Master Administrative Hierarchy Tables
--    Every table includes: id, parent FK, name_bn, name_en, aliases, bbs_code,
--    administrative_level, location_type, is_active, verification_status,
--    source_id, import_batch_id, last_verified_at.

CREATE TABLE IF NOT EXISTS public.divisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'division' CHECK (administrative_level = 'division'),
  location_type TEXT NOT NULL DEFAULT 'both' CHECK (location_type IN ('rural', 'urban', 'both')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  official_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id UUID NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  parent_id UUID GENERATED ALWAYS AS (division_id) STORED,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'district' CHECK (administrative_level = 'district'),
  location_type TEXT NOT NULL DEFAULT 'both' CHECK (location_type IN ('rural', 'urban', 'both')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  official_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (division_id, name_en)
);

CREATE TABLE IF NOT EXISTS public.upazilas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
  parent_id UUID GENERATED ALWAYS AS (district_id) STORED,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'upazila' CHECK (administrative_level = 'upazila'),
  location_type TEXT NOT NULL DEFAULT 'rural' CHECK (location_type IN ('rural', 'urban', 'both')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  official_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (district_id, name_en)
);

CREATE TABLE IF NOT EXISTS public.city_corporations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
  parent_id UUID GENERATED ALWAYS AS (district_id) STORED,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'city_corporation' CHECK (administrative_level = 'city_corporation'),
  location_type TEXT NOT NULL DEFAULT 'urban' CHECK (location_type = 'urban'),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  official_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (district_id, name_en)
);

CREATE TABLE IF NOT EXISTS public.municipalities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
  upazila_id UUID REFERENCES public.upazilas(id) ON DELETE SET NULL,
  parent_id UUID GENERATED ALWAYS AS (district_id) STORED,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'municipality' CHECK (administrative_level = 'municipality'),
  location_type TEXT NOT NULL DEFAULT 'urban' CHECK (location_type = 'urban'),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.thanas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
  city_corporation_id UUID REFERENCES public.city_corporations(id) ON DELETE SET NULL,
  municipality_id UUID REFERENCES public.municipalities(id) ON DELETE SET NULL,
  upazila_id UUID REFERENCES public.upazilas(id) ON DELETE SET NULL,
  parent_id UUID GENERATED ALWAYS AS (COALESCE(city_corporation_id, municipality_id, district_id)) STORED,
  thana_category TEXT NOT NULL DEFAULT 'metropolitan'
    CHECK (thana_category IN ('metropolitan', 'police_station', 'upazila_thana')),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'thana' CHECK (administrative_level = 'thana'),
  location_type TEXT NOT NULL DEFAULT 'urban' CHECK (location_type IN ('rural', 'urban', 'both')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.unions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upazila_id UUID NOT NULL REFERENCES public.upazilas(id) ON DELETE RESTRICT,
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
  parent_id UUID GENERATED ALWAYS AS (upazila_id) STORED,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'union' CHECK (administrative_level = 'union'),
  location_type TEXT NOT NULL DEFAULT 'rural' CHECK (location_type = 'rural'),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  official_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Unified Local Government Registry (links Union Parishads, Municipalities, City Corporations)
CREATE TABLE IF NOT EXISTS public.local_governments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL,
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
  lg_type TEXT NOT NULL CHECK (lg_type IN ('union', 'municipality', 'city_corporation')),
  union_id UUID UNIQUE REFERENCES public.unions(id) ON DELETE CASCADE,
  municipality_id UUID UNIQUE REFERENCES public.municipalities(id) ON DELETE CASCADE,
  city_corporation_id UUID UNIQUE REFERENCES public.city_corporations(id) ON DELETE CASCADE,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT,
  administrative_level TEXT NOT NULL DEFAULT 'local_government',
  location_type TEXT NOT NULL CHECK (location_type IN ('rural', 'urban')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CHECK (
    (CASE WHEN union_id IS NOT NULL THEN 1 ELSE 0 END) +
    (CASE WHEN municipality_id IS NOT NULL THEN 1 ELSE 0 END) +
    (CASE WHEN city_corporation_id IS NOT NULL THEN 1 ELSE 0 END) = 1
  )
);

CREATE TABLE IF NOT EXISTS public.wards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  union_id UUID REFERENCES public.unions(id) ON DELETE CASCADE,
  municipality_id UUID REFERENCES public.municipalities(id) ON DELETE CASCADE,
  city_corporation_id UUID REFERENCES public.city_corporations(id) ON DELETE CASCADE,
  thana_id UUID REFERENCES public.thanas(id) ON DELETE SET NULL,
  parent_id UUID GENERATED ALWAYS AS (COALESCE(thana_id, union_id, municipality_id, city_corporation_id)) STORED,
  ward_number INTEGER,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'ward' CHECK (administrative_level = 'ward'),
  location_type TEXT NOT NULL CHECK (location_type IN ('rural', 'urban')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CHECK (
    union_id IS NOT NULL
    OR municipality_id IS NOT NULL
    OR city_corporation_id IS NOT NULL
    OR thana_id IS NOT NULL
  )
);

CREATE TABLE IF NOT EXISTS public.mouzas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  union_id UUID NOT NULL REFERENCES public.unions(id) ON DELETE CASCADE,
  upazila_id UUID NOT NULL REFERENCES public.upazilas(id) ON DELETE RESTRICT,
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  parent_id UUID GENERATED ALWAYS AS (COALESCE(ward_id, union_id)) STORED,
  jl_number TEXT DEFAULT '',
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'mouza' CHECK (administrative_level = 'mouza'),
  location_type TEXT NOT NULL DEFAULT 'rural' CHECK (location_type = 'rural'),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.villages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  union_id UUID NOT NULL REFERENCES public.unions(id) ON DELETE CASCADE,
  upazila_id UUID NOT NULL REFERENCES public.upazilas(id) ON DELETE RESTRICT,
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  mouza_id UUID REFERENCES public.mouzas(id) ON DELETE SET NULL,
  parent_id UUID GENERATED ALWAYS AS (COALESCE(ward_id, mouza_id, union_id)) STORED,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'village' CHECK (administrative_level = 'village'),
  location_type TEXT NOT NULL DEFAULT 'rural' CHECK (location_type = 'rural'),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.mahallas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_id UUID REFERENCES public.wards(id) ON DELETE CASCADE,
  thana_id UUID REFERENCES public.thanas(id) ON DELETE SET NULL,
  city_corporation_id UUID REFERENCES public.city_corporations(id) ON DELETE CASCADE,
  municipality_id UUID REFERENCES public.municipalities(id) ON DELETE CASCADE,
  parent_id UUID GENERATED ALWAYS AS (COALESCE(ward_id, thana_id, municipality_id, city_corporation_id)) STORED,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'mahalla' CHECK (administrative_level = 'mahalla'),
  location_type TEXT NOT NULL DEFAULT 'urban' CHECK (location_type = 'urban'),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  CHECK (
    ward_id IS NOT NULL
    OR thana_id IS NOT NULL
    OR city_corporation_id IS NOT NULL
    OR municipality_id IS NOT NULL
  )
);

CREATE TABLE IF NOT EXISTS public.localities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE RESTRICT,
  upazila_id UUID REFERENCES public.upazilas(id) ON DELETE SET NULL,
  union_id UUID REFERENCES public.unions(id) ON DELETE SET NULL,
  city_corporation_id UUID REFERENCES public.city_corporations(id) ON DELETE SET NULL,
  municipality_id UUID REFERENCES public.municipalities(id) ON DELETE SET NULL,
  thana_id UUID REFERENCES public.thanas(id) ON DELETE SET NULL,
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  parent_id UUID GENERATED ALWAYS AS (
    COALESCE(ward_id, thana_id, union_id, municipality_id, city_corporation_id, upazila_id, district_id)
  ) STORED,
  postcode TEXT DEFAULT '',
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  aliases TEXT[] NOT NULL DEFAULT '{}',
  bbs_code TEXT UNIQUE,
  administrative_level TEXT NOT NULL DEFAULT 'locality' CHECK (administrative_level = 'locality'),
  location_type TEXT NOT NULL DEFAULT 'urban' CHECK (location_type IN ('rural', 'urban', 'both')),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified')),
  source_id UUID REFERENCES public.location_data_sources(id) ON DELETE SET NULL,
  import_batch_id UUID REFERENCES public.location_import_logs(id) ON DELETE SET NULL,
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. Performance Indexes (Parent FKs, BBS Codes, Active Flag, Search Fields)
CREATE INDEX IF NOT EXISTS idx_districts_division ON public.districts (division_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_districts_name_en ON public.districts (lower(name_en));
CREATE INDEX IF NOT EXISTS idx_districts_name_bn ON public.districts (name_bn);

CREATE INDEX IF NOT EXISTS idx_upazilas_district ON public.upazilas (district_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_upazilas_name_en ON public.upazilas (lower(name_en));
CREATE INDEX IF NOT EXISTS idx_upazilas_name_bn ON public.upazilas (name_bn);

CREATE INDEX IF NOT EXISTS idx_city_corporations_district ON public.city_corporations (district_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_municipalities_district ON public.municipalities (district_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_municipalities_upazila ON public.municipalities (upazila_id);
CREATE INDEX IF NOT EXISTS idx_municipalities_name_en ON public.municipalities (lower(name_en));

CREATE INDEX IF NOT EXISTS idx_thanas_district ON public.thanas (district_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_thanas_city_corp ON public.thanas (city_corporation_id);
CREATE INDEX IF NOT EXISTS idx_thanas_name_en ON public.thanas (lower(name_en));

CREATE INDEX IF NOT EXISTS idx_unions_upazila ON public.unions (upazila_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_unions_district ON public.unions (district_id);
CREATE INDEX IF NOT EXISTS idx_unions_name_en ON public.unions (lower(name_en));
CREATE INDEX IF NOT EXISTS idx_unions_name_bn ON public.unions (name_bn);

CREATE INDEX IF NOT EXISTS idx_local_governments_district ON public.local_governments (district_id, lg_type);

CREATE INDEX IF NOT EXISTS idx_wards_union ON public.wards (union_id);
CREATE INDEX IF NOT EXISTS idx_wards_municipality ON public.wards (municipality_id);
CREATE INDEX IF NOT EXISTS idx_wards_city_corp ON public.wards (city_corporation_id);
CREATE INDEX IF NOT EXISTS idx_wards_thana ON public.wards (thana_id);

CREATE INDEX IF NOT EXISTS idx_mouzas_union ON public.mouzas (union_id);
CREATE INDEX IF NOT EXISTS idx_mouzas_ward ON public.mouzas (ward_id);
CREATE INDEX IF NOT EXISTS idx_mouzas_name_en ON public.mouzas (lower(name_en));

CREATE INDEX IF NOT EXISTS idx_villages_union ON public.villages (union_id);
CREATE INDEX IF NOT EXISTS idx_villages_ward ON public.villages (ward_id);
CREATE INDEX IF NOT EXISTS idx_villages_mouza ON public.villages (mouza_id);
CREATE INDEX IF NOT EXISTS idx_villages_name_en ON public.villages (lower(name_en));
CREATE INDEX IF NOT EXISTS idx_villages_name_bn ON public.villages (name_bn);

CREATE INDEX IF NOT EXISTS idx_mahallas_ward ON public.mahallas (ward_id);
CREATE INDEX IF NOT EXISTS idx_mahallas_thana ON public.mahallas (thana_id);
CREATE INDEX IF NOT EXISTS idx_mahallas_city_corp ON public.mahallas (city_corporation_id);
CREATE INDEX IF NOT EXISTS idx_mahallas_municipality ON public.mahallas (municipality_id);
CREATE INDEX IF NOT EXISTS idx_mahallas_name_en ON public.mahallas (lower(name_en));

CREATE INDEX IF NOT EXISTS idx_localities_district ON public.localities (district_id);
CREATE INDEX IF NOT EXISTS idx_localities_thana ON public.localities (thana_id);
CREATE INDEX IF NOT EXISTS idx_localities_upazila ON public.localities (upazila_id);
CREATE INDEX IF NOT EXISTS idx_localities_city_corp ON public.localities (city_corporation_id);
CREATE INDEX IF NOT EXISTS idx_localities_postcode ON public.localities (postcode);
CREATE INDEX IF NOT EXISTS idx_localities_name_en ON public.localities (lower(name_en));

-- 4. Extend public.profiles with relational Bangladesh location references
--    (Preserves existing `district` text field so no existing accounts break)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS location_branch TEXT CHECK (location_branch IN ('rural', 'urban')),
  ADD COLUMN IF NOT EXISTS division_id UUID REFERENCES public.divisions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS upazila_id UUID REFERENCES public.upazilas(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS thana_id UUID REFERENCES public.thanas(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS local_government_id UUID REFERENCES public.local_governments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS union_id UUID REFERENCES public.unions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS municipality_id UUID REFERENCES public.municipalities(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS city_corporation_id UUID REFERENCES public.city_corporations(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS mouza_id UUID REFERENCES public.mouzas(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS village_id UUID REFERENCES public.villages(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS mahalla_id UUID REFERENCES public.mahallas(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS locality_id UUID REFERENCES public.localities(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS formatted_address_bn TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS formatted_address_en TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_profiles_division ON public.profiles (division_id);
CREATE INDEX IF NOT EXISTS idx_profiles_district ON public.profiles (district_id);
CREATE INDEX IF NOT EXISTS idx_profiles_upazila ON public.profiles (upazila_id);

-- 5. Row Level Security (Public Read Active Master Data; Admin-Only Mutations)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'location_data_sources',
    'divisions',
    'districts',
    'upazilas',
    'city_corporations',
    'municipalities',
    'local_governments',
    'thanas',
    'unions',
    'wards',
    'mouzas',
    'villages',
    'mahallas',
    'localities'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);

    IF tbl = 'location_data_sources' THEN
      EXECUTE format('DROP POLICY IF EXISTS "Public read location sources" ON public.%I;', tbl);
      EXECUTE format(
        'CREATE POLICY "Public read location sources" ON public.%I FOR SELECT USING (TRUE);',
        tbl
      );
    ELSE
      EXECUTE format('DROP POLICY IF EXISTS "Public read active %s" ON public.%I;', tbl, tbl);
      EXECUTE format(
        'CREATE POLICY "Public read active %s" ON public.%I FOR SELECT USING (is_active = TRUE OR public.is_banglaverse_admin(auth.uid()));',
        tbl,
        tbl
      );
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS "Admins manage %s" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Admins manage %s" ON public.%I FOR ALL USING (public.is_banglaverse_admin(auth.uid())) WITH CHECK (public.is_banglaverse_admin(auth.uid()));',
      tbl,
      tbl
    );
  END LOOP;
END $$;

ALTER TABLE public.location_import_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins read location import logs" ON public.location_import_logs;
CREATE POLICY "Admins read location import logs"
  ON public.location_import_logs
  FOR SELECT
  USING (public.is_banglaverse_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins manage location import logs" ON public.location_import_logs;
CREATE POLICY "Admins manage location import logs"
  ON public.location_import_logs
  FOR ALL
  USING (public.is_banglaverse_admin(auth.uid()))
  WITH CHECK (public.is_banglaverse_admin(auth.uid()));
