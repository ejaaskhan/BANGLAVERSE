-- ============================================================================
-- BANGLAVERSE — Initial Database Foundation Migration (PostgreSQL / Supabase)
-- Tables: profiles, user_roles, notifications, site_settings
-- Security: Row Level Security (RLS) enabled on every table
-- ============================================================================

-- 1. Role enumeration for scalable cross-module permissions
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'banglaverse_role') THEN
    CREATE TYPE public.banglaverse_role AS ENUM ('citizen', 'contributor', 'moderator', 'admin');
  END IF;
END $$;

-- 2. PROFILES table (1-to-1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  district TEXT DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'bn' CHECK (preferred_language IN ('bn', 'en')),
  avatar_url TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. USER_ROLES table (supports multi-role ecosystem access across future modules)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.banglaverse_role NOT NULL DEFAULT 'citizen',
  assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, role)
);

-- 4. NOTIFICATIONS table (bilingual cross-module user alerts)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_key TEXT NOT NULL DEFAULT 'platform'
    CHECK (module_key IN ('platform', 'gramverse', 'probashi-connect', 'porashona-360', 'digital-doctor-khana')),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  action_url TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

-- 5. SITE_SETTINGS table (key-value platform configuration)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT DEFAULT '',
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 6. Helper function: updated_at timestamp maintenance
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 7. Security-definer helper to check admin privileges without recursive RLS queries
CREATE OR REPLACE FUNCTION public.is_banglaverse_admin(check_user_id UUID)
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
      AND role = 'admin'
  );
$$;

-- 8. Auto-provision profile, default 'citizen' role, and welcome notification on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_lang TEXT;
BEGIN
  v_full_name := COALESCE(NEW.raw_user_meta_data ->> 'full_name', '');
  v_lang := CASE
    WHEN (NEW.raw_user_meta_data ->> 'preferred_language') IN ('bn', 'en')
      THEN NEW.raw_user_meta_data ->> 'preferred_language'
    ELSE 'bn'
  END;

  INSERT INTO public.profiles (id, full_name, display_name, preferred_language)
  VALUES (NEW.id, v_full_name, v_full_name, v_lang)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'citizen')
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.notifications (user_id, module_key, title_bn, title_en, body_bn, body_en, action_url)
  VALUES (
    NEW.id,
    'platform',
    'BANGLAVERSE-এ স্বাগতম',
    'Welcome to BANGLAVERSE',
    'আপনার ডিজিটাল অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে। প্রোফাইল সম্পূর্ণ করুন এবং আমাদের চারটি মূল সেবা ঘুরে দেখুন।',
    'Your digital account is ready. Complete your profile and explore our four core ecosystem services.',
    '/dashboard/profile'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id OR public.is_banglaverse_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- USER_ROLES policies (users can view their own roles; only admins can assign/modify roles)
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() = user_id OR public.is_banglaverse_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage user roles" ON public.user_roles;
CREATE POLICY "Admins can manage user roles"
  ON public.user_roles
  FOR ALL
  USING (public.is_banglaverse_admin(auth.uid()))
  WITH CHECK (public.is_banglaverse_admin(auth.uid()));

-- NOTIFICATIONS policies (strictly user-scoped)
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications"
  ON public.notifications
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can mark their own notifications read" ON public.notifications;
CREATE POLICY "Users can mark their own notifications read"
  ON public.notifications
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can insert notifications" ON public.notifications;
CREATE POLICY "Admins can insert notifications"
  ON public.notifications
  FOR INSERT
  WITH CHECK (public.is_banglaverse_admin(auth.uid()));

-- SITE_SETTINGS policies (public read only for is_public = true; admin-only write)
DROP POLICY IF EXISTS "Public settings are readable by everyone" ON public.site_settings;
CREATE POLICY "Public settings are readable by everyone"
  ON public.site_settings
  FOR SELECT
  USING (is_public = TRUE OR public.is_banglaverse_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage site settings" ON public.site_settings;
CREATE POLICY "Admins can manage site settings"
  ON public.site_settings
  FOR ALL
  USING (public.is_banglaverse_admin(auth.uid()))
  WITH CHECK (public.is_banglaverse_admin(auth.uid()));

-- 10. Seed initial public site_settings entries safely
INSERT INTO public.site_settings (key, value, description, is_public)
VALUES
  (
    'brand',
    '{"name":"BANGLAVERSE","tagline_en":"One Nation. One Digital Universe.","tagline_bn":"এক বাংলাদেশ, এক ডিজিটাল বিশ্ব।","developer":"Developed by Dev. E"}'::jsonb,
    'Core public brand metadata',
    TRUE
  ),
  (
    'active_modules',
    '{"gramverse":"foundation","probashi-connect":"foundation","porashona-360":"foundation","digital-doctor-khana":"foundation"}'::jsonb,
    'Release stage for each ecosystem module',
    TRUE
  )
ON CONFLICT (key) DO NOTHING;
