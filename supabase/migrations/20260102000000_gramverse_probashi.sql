-- ============================================================================
-- BANGLAVERSE Phase 2 Migration: GRAMVERSE + PROBASHI CONNECT + MODERATION
-- Extends 20260101000000_banglaverse_foundation.sql without breaking existing tables
-- ============================================================================

-- 1. Enums for moderation and service categorization
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'moderation_status') THEN
    CREATE TYPE public.moderation_status AS ENUM ('pending', 'approved', 'rejected');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'location_level') THEN
    CREATE TYPE public.location_level AS ENUM ('division', 'district', 'upazila', 'union', 'village');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'local_service_category') THEN
    CREATE TYPE public.local_service_category AS ENUM (
      'local_shop',
      'agriculture_service',
      'transport',
      'mechanic',
      'electrician',
      'plumber',
      'internet_provider',
      'local_professional',
      'community_org'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'community_post_type') THEN
    CREATE TYPE public.community_post_type AS ENUM (
      'post',
      'announcement',
      'lost_found',
      'help_request',
      'notice'
    );
  END IF;
END $$;

-- 2. Security-definer helper for Moderator or Admin privileges
CREATE OR REPLACE FUNCTION public.is_banglaverse_moderator(check_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = check_user_id
      AND role IN ('admin', 'moderator')
  );
$$;

-- ============================================================================
-- 3. GRAMVERSE TABLES
-- ============================================================================

-- Hierarchical administrative locations (Division -> District -> Upazila -> Union -> Village)
CREATE TABLE IF NOT EXISTS public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES public.locations(id) ON DELETE CASCADE,
  level public.location_level NOT NULL,
  code TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_locations_parent ON public.locations (parent_id);
CREATE INDEX IF NOT EXISTS idx_locations_level ON public.locations (level);

-- Local Services Directory (9 categories)
CREATE TABLE IF NOT EXISTS public.local_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  category public.local_service_category NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_bn TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  provider_name TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  contact_hours_bn TEXT NOT NULL DEFAULT '',
  contact_hours_en TEXT NOT NULL DEFAULT '',
  address_bn TEXT NOT NULL DEFAULT '',
  address_en TEXT NOT NULL DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  moderation_status public.moderation_status NOT NULL DEFAULT 'pending',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  moderated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_local_services_category ON public.local_services (category);
CREATE INDEX IF NOT EXISTS idx_local_services_location ON public.local_services (location_id);
CREATE INDEX IF NOT EXISTS idx_local_services_status ON public.local_services (moderation_status);

-- Community Posts (posts, announcements, lost & found, help requests, notices)
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_key TEXT NOT NULL DEFAULT 'gramverse'
    CHECK (module_key IN ('gramverse', 'probashi-connect')),
  post_type public.community_post_type NOT NULL DEFAULT 'post',
  location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  country_code TEXT DEFAULT '',
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  author_label TEXT NOT NULL DEFAULT '',
  contact_hint TEXT DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  moderation_status public.moderation_status NOT NULL DEFAULT 'pending',
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  moderated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_community_posts_module_status
  ON public.community_posts (module_key, moderation_status, created_at DESC);

-- Community Events
CREATE TABLE IF NOT EXISTS public.community_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_key TEXT NOT NULL DEFAULT 'gramverse'
    CHECK (module_key IN ('gramverse', 'probashi-connect')),
  location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_bn TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  organizer_bn TEXT NOT NULL DEFAULT '',
  organizer_en TEXT NOT NULL DEFAULT '',
  event_date TIMESTAMPTZ NOT NULL,
  venue_bn TEXT NOT NULL DEFAULT '',
  venue_en TEXT NOT NULL DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  moderation_status public.moderation_status NOT NULL DEFAULT 'pending',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_community_events_date
  ON public.community_events (moderation_status, event_date ASC);

-- Public Announcements & Important Notices
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_key TEXT NOT NULL DEFAULT 'gramverse'
    CHECK (module_key IN ('platform', 'gramverse', 'probashi-connect')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'important', 'urgent')),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  moderation_status public.moderation_status NOT NULL DEFAULT 'pending',
  published_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_announcements_module_status
  ON public.announcements (module_key, moderation_status, created_at DESC);

-- Agriculture Resources (crops, farming guides, farmer profiles, agri news)
CREATE TABLE IF NOT EXISTS public.agriculture_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type TEXT NOT NULL CHECK (resource_type IN ('crop', 'guide', 'farmer_profile', 'news')),
  season_bn TEXT DEFAULT '',
  season_en TEXT DEFAULT '',
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_bn TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  source_label_bn TEXT NOT NULL DEFAULT 'নমুনা ও সাধারণ তথ্য নির্দেশিকা',
  source_label_en TEXT NOT NULL DEFAULT 'Sample informational guide (non-official)',
  location_label_bn TEXT DEFAULT '',
  location_label_en TEXT DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  moderation_status public.moderation_status NOT NULL DEFAULT 'approved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ============================================================================
-- 4. PROBASHI CONNECT TABLES
-- ============================================================================

-- Countries Directory (Top 8 diaspora hubs & extensible)
CREATE TABLE IF NOT EXISTS public.countries (
  code TEXT PRIMARY KEY,
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  region_bn TEXT NOT NULL,
  region_en TEXT NOT NULL,
  currency_code TEXT NOT NULL DEFAULT '',
  emergency_number TEXT NOT NULL DEFAULT '',
  overview_bn TEXT NOT NULL DEFAULT '',
  overview_en TEXT NOT NULL DEFAULT '',
  passport_guide_bn TEXT NOT NULL DEFAULT '',
  passport_guide_en TEXT NOT NULL DEFAULT '',
  visa_guide_bn TEXT NOT NULL DEFAULT '',
  visa_guide_en TEXT NOT NULL DEFAULT '',
  remittance_guide_bn TEXT NOT NULL DEFAULT '',
  remittance_guide_en TEXT NOT NULL DEFAULT '',
  travel_guide_bn TEXT NOT NULL DEFAULT '',
  travel_guide_en TEXT NOT NULL DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Embassy & Consulate Informational Directory (non-affiliated informational records)
CREATE TABLE IF NOT EXISTS public.embassy_directory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code TEXT NOT NULL REFERENCES public.countries(code) ON DELETE CASCADE,
  mission_name_bn TEXT NOT NULL,
  mission_name_en TEXT NOT NULL,
  city_bn TEXT NOT NULL,
  city_en TEXT NOT NULL,
  address_guidance_bn TEXT NOT NULL DEFAULT '',
  address_guidance_en TEXT NOT NULL DEFAULT '',
  service_hours_bn TEXT NOT NULL DEFAULT '',
  service_hours_en TEXT NOT NULL DEFAULT '',
  helpline_note_bn TEXT NOT NULL DEFAULT '',
  helpline_note_en TEXT NOT NULL DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  moderation_status public.moderation_status NOT NULL DEFAULT 'approved',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_embassy_country ON public.embassy_directory (country_code);

-- STRICTLY PRIVATE: Expatriate Profiles (never publicly readable)
CREATE TABLE IF NOT EXISTS public.expatriate_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  residence_country_code TEXT REFERENCES public.countries(code) ON DELETE SET NULL,
  residence_city TEXT NOT NULL DEFAULT '',
  occupation TEXT NOT NULL DEFAULT '',
  home_district TEXT NOT NULL DEFAULT '',
  emergency_contact_name TEXT NOT NULL DEFAULT '',
  emergency_contact_phone TEXT NOT NULL DEFAULT '',
  family_member_count INTEGER DEFAULT 0 CHECK (family_member_count >= 0 AND family_member_count <= 30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- STRICTLY PRIVATE: Family Assistance & Expatriate Support Requests
CREATE TABLE IF NOT EXISTS public.support_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  module_key TEXT NOT NULL DEFAULT 'probashi-connect'
    CHECK (module_key IN ('gramverse', 'probashi-connect')),
  request_type TEXT NOT NULL
    CHECK (request_type IN ('family_assistance', 'emergency_guidance', 'document_help', 'local_service', 'general_help')),
  country_code TEXT DEFAULT '',
  home_district TEXT DEFAULT '',
  requester_name TEXT NOT NULL,
  contact_channel TEXT NOT NULL,
  details TEXT NOT NULL,
  urgency TEXT NOT NULL DEFAULT 'normal' CHECK (urgency IN ('normal', 'priority')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'closed')),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_support_requests_user ON public.support_requests (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_requests_status ON public.support_requests (status, created_at DESC);

-- STRICTLY PRIVATE: Saved Services / User Favorites
CREATE TABLE IF NOT EXISTS public.saved_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('local_service', 'country', 'embassy', 'agriculture')),
  item_id TEXT NOT NULL,
  item_title_bn TEXT NOT NULL DEFAULT '',
  item_title_en TEXT NOT NULL DEFAULT '',
  item_route TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, item_type, item_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_services_user ON public.saved_services (user_id, created_at DESC);

-- MODERATION: User Content Reports
CREATE TABLE IF NOT EXISTS public.content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  target_type TEXT NOT NULL
    CHECK (target_type IN ('local_service', 'community_post', 'community_event', 'announcement', 'embassy_directory')),
  target_id TEXT NOT NULL,
  target_title TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL,
  details TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved', 'dismissed')),
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_content_reports_status ON public.content_reports (status, created_at DESC);

-- ============================================================================
-- 5. UPDATED_AT TRIGGERS
-- ============================================================================

DROP TRIGGER IF EXISTS trg_local_services_updated_at ON public.local_services;
CREATE TRIGGER trg_local_services_updated_at
  BEFORE UPDATE ON public.local_services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_community_posts_updated_at ON public.community_posts;
CREATE TRIGGER trg_community_posts_updated_at
  BEFORE UPDATE ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_announcements_updated_at ON public.announcements;
CREATE TRIGGER trg_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_expatriate_profiles_updated_at ON public.expatriate_profiles;
CREATE TRIGGER trg_expatriate_profiles_updated_at
  BEFORE UPDATE ON public.expatriate_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_support_requests_updated_at ON public.support_requests;
CREATE TRIGGER trg_support_requests_updated_at
  BEFORE UPDATE ON public.support_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_content_reports_updated_at ON public.content_reports;
CREATE TRIGGER trg_content_reports_updated_at
  BEFORE UPDATE ON public.content_reports
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agriculture_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.embassy_directory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expatriate_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;

-- LOCATIONS: public read, admin write
DROP POLICY IF EXISTS "Locations readable by everyone" ON public.locations;
CREATE POLICY "Locations readable by everyone"
  ON public.locations FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage locations" ON public.locations;
CREATE POLICY "Admins manage locations"
  ON public.locations FOR ALL
  USING (public.is_banglaverse_admin(auth.uid()))
  WITH CHECK (public.is_banglaverse_admin(auth.uid()));

-- LOCAL_SERVICES: approved public read; owner sees own pending; moderators/admins manage all
DROP POLICY IF EXISTS "Approved local services are public" ON public.local_services;
CREATE POLICY "Approved local services are public"
  ON public.local_services FOR SELECT
  USING (
    moderation_status = 'approved'
    OR auth.uid() = created_by
    OR public.is_banglaverse_moderator(auth.uid())
  );

DROP POLICY IF EXISTS "Authenticated users submit local services as pending" ON public.local_services;
CREATE POLICY "Authenticated users submit local services as pending"
  ON public.local_services FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND auth.uid() = created_by
    AND moderation_status = 'pending'
  );

DROP POLICY IF EXISTS "Moderators manage local services" ON public.local_services;
CREATE POLICY "Moderators manage local services"
  ON public.local_services FOR UPDATE
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Moderators delete local services" ON public.local_services;
CREATE POLICY "Moderators delete local services"
  ON public.local_services FOR DELETE
  USING (public.is_banglaverse_moderator(auth.uid()));

-- COMMUNITY_POSTS: approved public read; authenticated users submit pending; moderators approve/remove
DROP POLICY IF EXISTS "Approved community posts are public" ON public.community_posts;
CREATE POLICY "Approved community posts are public"
  ON public.community_posts FOR SELECT
  USING (
    moderation_status = 'approved'
    OR auth.uid() = author_id
    OR public.is_banglaverse_moderator(auth.uid())
  );

DROP POLICY IF EXISTS "Authenticated users submit community posts as pending" ON public.community_posts;
CREATE POLICY "Authenticated users submit community posts as pending"
  ON public.community_posts FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND auth.uid() = author_id
    AND moderation_status = 'pending'
  );

DROP POLICY IF EXISTS "Moderators manage community posts" ON public.community_posts;
CREATE POLICY "Moderators manage community posts"
  ON public.community_posts FOR UPDATE
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Moderators or owners delete community posts" ON public.community_posts;
CREATE POLICY "Moderators or owners delete community posts"
  ON public.community_posts FOR DELETE
  USING (auth.uid() = author_id OR public.is_banglaverse_moderator(auth.uid()));

-- COMMUNITY_EVENTS: approved public read; moderators manage
DROP POLICY IF EXISTS "Approved community events are public" ON public.community_events;
CREATE POLICY "Approved community events are public"
  ON public.community_events FOR SELECT
  USING (moderation_status = 'approved' OR public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Moderators manage community events" ON public.community_events;
CREATE POLICY "Moderators manage community events"
  ON public.community_events FOR ALL
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- ANNOUNCEMENTS: approved public read; moderators manage
DROP POLICY IF EXISTS "Approved announcements are public" ON public.announcements;
CREATE POLICY "Approved announcements are public"
  ON public.announcements FOR SELECT
  USING (moderation_status = 'approved' OR public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Moderators manage announcements" ON public.announcements;
CREATE POLICY "Moderators manage announcements"
  ON public.announcements FOR ALL
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- AGRICULTURE_RESOURCES: approved public read; moderators manage
DROP POLICY IF EXISTS "Approved agriculture resources are public" ON public.agriculture_resources;
CREATE POLICY "Approved agriculture resources are public"
  ON public.agriculture_resources FOR SELECT
  USING (moderation_status = 'approved' OR public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Moderators manage agriculture resources" ON public.agriculture_resources;
CREATE POLICY "Moderators manage agriculture resources"
  ON public.agriculture_resources FOR ALL
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- COUNTRIES & EMBASSY_DIRECTORY: public informational read; moderators manage
DROP POLICY IF EXISTS "Countries readable by everyone" ON public.countries;
CREATE POLICY "Countries readable by everyone"
  ON public.countries FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Moderators manage countries" ON public.countries;
CREATE POLICY "Moderators manage countries"
  ON public.countries FOR ALL
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Approved embassy listings are public" ON public.embassy_directory;
CREATE POLICY "Approved embassy listings are public"
  ON public.embassy_directory FOR SELECT
  USING (moderation_status = 'approved' OR public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Moderators manage embassy directory" ON public.embassy_directory;
CREATE POLICY "Moderators manage embassy directory"
  ON public.embassy_directory FOR ALL
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- EXPATRIATE_PROFILES: STRICTLY PRIVATE (owner only; admin read-only audit)
DROP POLICY IF EXISTS "Users view own expatriate profile" ON public.expatriate_profiles;
CREATE POLICY "Users view own expatriate profile"
  ON public.expatriate_profiles FOR SELECT
  USING (auth.uid() = user_id OR public.is_banglaverse_admin(auth.uid()));

DROP POLICY IF EXISTS "Users insert own expatriate profile" ON public.expatriate_profiles;
CREATE POLICY "Users insert own expatriate profile"
  ON public.expatriate_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own expatriate profile" ON public.expatriate_profiles;
CREATE POLICY "Users update own expatriate profile"
  ON public.expatriate_profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- SUPPORT_REQUESTS: STRICTLY PRIVATE (owner sees own; authorized moderators/admins review)
DROP POLICY IF EXISTS "Users view own support requests" ON public.support_requests;
CREATE POLICY "Users view own support requests"
  ON public.support_requests FOR SELECT
  USING (auth.uid() = user_id OR public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Authenticated users create own support requests" ON public.support_requests;
CREATE POLICY "Authenticated users create own support requests"
  ON public.support_requests FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

DROP POLICY IF EXISTS "Moderators update support requests" ON public.support_requests;
CREATE POLICY "Moderators update support requests"
  ON public.support_requests FOR UPDATE
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- SAVED_SERVICES: strictly owner-scoped bookmarks
DROP POLICY IF EXISTS "Users manage own saved services" ON public.saved_services;
CREATE POLICY "Users manage own saved services"
  ON public.saved_services FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- CONTENT_REPORTS: authenticated users can submit; only moderators/admins read & resolve
DROP POLICY IF EXISTS "Authenticated users submit reports" ON public.content_reports;
CREATE POLICY "Authenticated users submit reports"
  ON public.content_reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Moderators view and resolve reports" ON public.content_reports;
CREATE POLICY "Moderators view and resolve reports"
  ON public.content_reports FOR SELECT
  USING (auth.uid() = reporter_id OR public.is_banglaverse_moderator(auth.uid()));

DROP POLICY IF EXISTS "Moderators update reports" ON public.content_reports;
CREATE POLICY "Moderators update reports"
  ON public.content_reports FOR UPDATE
  USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));
