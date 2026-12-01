-- ============================================================================
-- BANGLAVERSE — Migration 5: Central Integration, 10-Role RBAC, Audit Logs,
-- Unified Notifications & Secure Storage Policies (PostgreSQL / Supabase)
-- ============================================================================
-- Non-destructive & idempotent: extends Migrations 1–4 without duplicating tables.
-- ============================================================================

-- 1. Expand public.banglaverse_role enum to support all 10 ecosystem roles
--    (Guest = unauthenticated visitor; Registered User = 'citizen')
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'student';
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'teacher';
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'parent';
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'healthcare_provider';
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'local_service_provider';
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'super_admin';

-- 2. Harden security-definer role check helpers
CREATE OR REPLACE FUNCTION public.is_banglaverse_super_admin(check_user_id UUID)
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
      AND role = 'super_admin'
  );
$$;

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
      AND role IN ('admin', 'super_admin')
  );
$$;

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
      AND role IN ('moderator', 'admin', 'super_admin')
  );
$$;

-- 3. Strengthen user_roles protection: only super_admin may assign/revoke admin or super_admin
DROP POLICY IF EXISTS "Admins can manage user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins manage non-privileged roles" ON public.user_roles;
DROP POLICY IF EXISTS "Super admins manage all roles" ON public.user_roles;

CREATE POLICY "Super admins manage all roles"
  ON public.user_roles
  FOR ALL
  USING (public.is_banglaverse_super_admin(auth.uid()))
  WITH CHECK (public.is_banglaverse_super_admin(auth.uid()));

CREATE POLICY "Admins manage non-admin roles"
  ON public.user_roles
  FOR ALL
  USING (
    public.is_banglaverse_admin(auth.uid())
    AND role NOT IN ('admin', 'super_admin')
  )
  WITH CHECK (
    public.is_banglaverse_admin(auth.uid())
    AND role NOT IN ('admin', 'super_admin')
  );

-- 4. IMMUTABLE ADMIN AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL DEFAULT '',
  target_label TEXT NOT NULL DEFAULT '',
  module_key TEXT NOT NULL DEFAULT 'platform'
    CHECK (module_key IN ('platform', 'gramverse', 'probashi-connect', 'porashona-360', 'digital-doctor-khana')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created
  ON public.admin_audit_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_module
  ON public.admin_audit_logs (module_key, created_at DESC);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can read audit logs"
  ON public.admin_audit_logs
  FOR SELECT
  USING (public.is_banglaverse_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins can insert audit logs"
  ON public.admin_audit_logs
  FOR INSERT
  WITH CHECK (public.is_banglaverse_admin(auth.uid()));

-- Intentionally NO UPDATE or DELETE policy on admin_audit_logs to preserve tamper resistance.

-- 5. EXTEND NOTIFICATIONS FOR UNIFIED CROSS-MODULE CATEGORIES
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'system'
  CHECK (category IN ('appointment', 'learning', 'community', 'service_request', 'announcement', 'system'));

CREATE INDEX IF NOT EXISTS idx_notifications_user_category
  ON public.notifications (user_id, category, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id, is_read)
  WHERE is_read = FALSE;

-- 6. UPDATE PUBLIC SITE_SETTINGS TO REFLECT ALL 4 ACTIVE MODULES
UPDATE public.site_settings
SET value = '{"gramverse":"active","probashi-connect":"active","porashona-360":"active","digital-doctor-khana":"active"}'::jsonb,
    updated_at = timezone('utc', now())
WHERE key = 'active_modules';

INSERT INTO public.site_settings (key, value, description, is_public)
VALUES
  (
    'notification_channels',
    '{"in_app":true,"email_configured":false,"push_configured":false}'::jsonb,
    'Active notification delivery channels (email/push require external provider credentials)',
    TRUE
  ),
  (
    'security_posture',
    '{"rls_enforced":true,"ai_rate_limit_rpm":15,"self_role_escalation_blocked":true}'::jsonb,
    'Platform security metadata',
    FALSE
  )
ON CONFLICT (key) DO NOTHING;

-- 7. SECURE SUPABASE STORAGE BUCKETS & OWNER-SCOPED POLICIES
--    Protected with DO block so local PostgreSQL instances without storage schema skip cleanly.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'storage') THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES
      ('banglaverse-avatars', 'banglaverse-avatars', TRUE, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
      ('banglaverse-learning-materials', 'banglaverse-learning-materials', FALSE, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png']),
      ('banglaverse-private-docs', 'banglaverse-private-docs', FALSE, 5242880, ARRAY['application/pdf', 'image/jpeg', 'image/png'])
    ON CONFLICT (id) DO NOTHING;

    -- Avatars: public read, users upload/update/delete strictly inside their own <uid>/ folder
    DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
    CREATE POLICY "Public read avatars"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'banglaverse-avatars');

    DROP POLICY IF EXISTS "Users manage own avatars" ON storage.objects;
    CREATE POLICY "Users manage own avatars"
      ON storage.objects FOR ALL
      USING (
        bucket_id = 'banglaverse-avatars'
        AND auth.uid() IS NOT NULL
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
      WITH CHECK (
        bucket_id = 'banglaverse-avatars'
        AND auth.uid() IS NOT NULL
        AND (storage.foldername(name))[1] = auth.uid()::text
      );

    -- Learning materials: authenticated read; teachers/admins manage own folder
    DROP POLICY IF EXISTS "Authenticated users read learning materials" ON storage.objects;
    CREATE POLICY "Authenticated users read learning materials"
      ON storage.objects FOR SELECT
      USING (
        bucket_id = 'banglaverse-learning-materials'
        AND auth.uid() IS NOT NULL
      );

    DROP POLICY IF EXISTS "Teachers and admins upload learning materials" ON storage.objects;
    CREATE POLICY "Teachers and admins upload learning materials"
      ON storage.objects FOR INSERT
      WITH CHECK (
        bucket_id = 'banglaverse-learning-materials'
        AND auth.uid() IS NOT NULL
        AND (storage.foldername(name))[1] = auth.uid()::text
        AND EXISTS (
          SELECT 1 FROM public.user_roles
          WHERE user_id = auth.uid()
            AND role IN ('teacher', 'admin', 'super_admin')
        )
      );

    -- Private documents (health/family/verification): strictly owner or admin read/write
    DROP POLICY IF EXISTS "Owners and admins access private docs" ON storage.objects;
    CREATE POLICY "Owners and admins access private docs"
      ON storage.objects FOR ALL
      USING (
        bucket_id = 'banglaverse-private-docs'
        AND auth.uid() IS NOT NULL
        AND (
          (storage.foldername(name))[1] = auth.uid()::text
          OR public.is_banglaverse_admin(auth.uid())
        )
      )
      WITH CHECK (
        bucket_id = 'banglaverse-private-docs'
        AND auth.uid() IS NOT NULL
        AND (storage.foldername(name))[1] = auth.uid()::text
      );
  END IF;
END $$;
