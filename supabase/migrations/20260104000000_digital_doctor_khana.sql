-- ============================================================================
-- BANGLAVERSE — Master Prompt 4 Migration: DIGITAL DOCTOR KHANA
-- Preserves all foundation, GRAMVERSE, Probashi Connect, and PORASHONA 360 tables.
-- Adds:
--   - doctors, doctor_credentials, provider_verifications
--   - hospitals, clinics, diagnostic_centers, healthcare_services
--   - appointments, patient_profiles, saved_doctors, health_articles
-- Security:
--   - Strict Row Level Security on every table
--   - patient_profiles, appointments, and saved_doctors are NEVER publicly readable
--   - Doctor verification & appointment confirmation restricted to authorized moderators/admins
-- ============================================================================

-- 1. DOCTORS DIRECTORY
CREATE TABLE IF NOT EXISTS public.doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name_bn TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  specialty_key TEXT NOT NULL,
  specialty_bn TEXT NOT NULL,
  specialty_en TEXT NOT NULL,
  qualifications_summary TEXT NOT NULL DEFAULT '',
  experience_years SMALLINT CHECK (experience_years >= 0 AND experience_years <= 70),
  primary_facility_bn TEXT DEFAULT '',
  primary_facility_en TEXT DEFAULT '',
  consultation_info_bn TEXT DEFAULT '',
  consultation_info_en TEXT DEFAULT '',
  consultation_fee_bdt INTEGER CHECK (consultation_fee_bdt IS NULL OR consultation_fee_bdt >= 0),
  telemedicine_ready BOOLEAN NOT NULL DEFAULT FALSE,
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  address_bn TEXT DEFAULT '',
  address_en TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending_review', 'verified', 'suspended')),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_doctors_division_specialty
  ON public.doctors (division, specialty_key, verification_status);

-- 2. DOCTOR CREDENTIALS (Only displayed as verified when actually reviewed)
CREATE TABLE IF NOT EXISTS public.doctor_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  degree_title TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT '',
  registration_body TEXT NOT NULL DEFAULT 'BMDC',
  registration_reference TEXT DEFAULT '',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_doctor_credentials_doctor ON public.doctor_credentials (doctor_id);

-- 3. HOSPITALS
CREATE TABLE IF NOT EXISTS public.hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  hospital_type TEXT NOT NULL DEFAULT 'general'
    CHECK (hospital_type IN ('public', 'private', 'specialized', 'general', 'upazila_health_complex')),
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  address_bn TEXT NOT NULL DEFAULT '',
  address_en TEXT NOT NULL DEFAULT '',
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  services_bn TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  services_en TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  contact_phone TEXT DEFAULT '',
  emergency_capable BOOLEAN NOT NULL DEFAULT FALSE,
  operating_hours TEXT DEFAULT '',
  hours_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending_review', 'verified', 'suspended')),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_hospitals_division ON public.hospitals (division, district);

-- 4. CLINICS
CREATE TABLE IF NOT EXISTS public.clinics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  address_bn TEXT NOT NULL DEFAULT '',
  address_en TEXT NOT NULL DEFAULT '',
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  services_bn TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  services_en TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  contact_phone TEXT DEFAULT '',
  operating_hours TEXT DEFAULT '',
  hours_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending_review', 'verified', 'suspended')),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_clinics_division ON public.clinics (division, district);

-- 5. DIAGNOSTIC CENTERS
CREATE TABLE IF NOT EXISTS public.diagnostic_centers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  address_bn TEXT NOT NULL DEFAULT '',
  address_en TEXT NOT NULL DEFAULT '',
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  services_bn TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  services_en TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  contact_phone TEXT DEFAULT '',
  operating_hours TEXT DEFAULT '',
  hours_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending_review', 'verified', 'suspended')),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_diagnostic_centers_division ON public.diagnostic_centers (division, district);

-- 6. HEALTHCARE SERVICES (Blood Banks, Pharmacies, and Specialty Services)
CREATE TABLE IF NOT EXISTS public.healthcare_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_category TEXT NOT NULL
    CHECK (service_category IN ('blood_bank', 'pharmacy', 'maternal_care', 'pathology', 'imaging', 'ambulance_info', 'general_care')),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  division TEXT NOT NULL,
  district TEXT NOT NULL,
  address_bn TEXT NOT NULL DEFAULT '',
  address_en TEXT NOT NULL DEFAULT '',
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  services_bn TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  services_en TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  contact_phone TEXT DEFAULT '',
  operating_hours TEXT DEFAULT '',
  hours_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending_review', 'verified', 'suspended')),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_healthcare_services_cat_div
  ON public.healthcare_services (service_category, division);

-- 7. PATIENT PROFILES (STRICTLY PRIVATE — NEVER PUBLICLY READABLE)
CREATE TABLE IF NOT EXISTS public.patient_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  division TEXT DEFAULT '',
  district TEXT DEFAULT '',
  birth_year SMALLINT CHECK (birth_year IS NULL OR birth_year BETWEEN 1900 AND 2026),
  blood_group TEXT DEFAULT '' CHECK (blood_group IN ('', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  emergency_contact_name TEXT DEFAULT '',
  emergency_contact_phone TEXT DEFAULT '',
  allergies_note TEXT DEFAULT '',
  chronic_conditions_note TEXT DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'bn' CHECK (preferred_language IN ('bn', 'en')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 8. APPOINTMENTS & TELEMEDICINE CONSULTATION RECORDS (PRIVATE)
-- New requests default to 'pending_confirmation' — never falsely marked confirmed on creation
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL,
  doctor_name_snapshot TEXT NOT NULL,
  specialty_snapshot TEXT NOT NULL DEFAULT '',
  facility_snapshot TEXT NOT NULL DEFAULT '',
  consultation_mode TEXT NOT NULL DEFAULT 'in_person'
    CHECK (consultation_mode IN ('in_person', 'telemedicine_request')),
  preferred_date DATE NOT NULL,
  preferred_time_slot TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  visit_reason TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending_confirmation'
    CHECK (status IN ('pending_confirmation', 'confirmed', 'rescheduled', 'cancelled', 'completed')),
  telemedicine_provider TEXT DEFAULT 'not_configured',
  telemedicine_room_ref TEXT DEFAULT '',
  provider_note TEXT DEFAULT '',
  cancellation_reason TEXT DEFAULT '',
  confirmed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments (patient_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments (status, preferred_date);

-- 9. SAVED DOCTORS (STRICTLY USER-OWNED)
CREATE TABLE IF NOT EXISTS public.saved_doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_ref_id TEXT NOT NULL,
  doctor_name_bn TEXT NOT NULL,
  doctor_name_en TEXT NOT NULL,
  specialty_bn TEXT NOT NULL DEFAULT '',
  specialty_en TEXT NOT NULL DEFAULT '',
  facility_name TEXT DEFAULT '',
  division TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, doctor_ref_id)
);

-- 10. HEALTH ARTICLES (Trustworthy Public Health Education with Sources & Review Dates)
CREATE TABLE IF NOT EXISTS public.health_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL
    CHECK (category IN ('general_wellness', 'preventive_healthcare', 'maternal_child', 'nutrition', 'first_aid', 'public_health')),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_bn TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  body_bn TEXT NOT NULL,
  body_en TEXT NOT NULL,
  source_organization TEXT NOT NULL,
  source_reference_note TEXT DEFAULT '',
  reviewed_date DATE NOT NULL DEFAULT CURRENT_DATE,
  moderation_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (moderation_status IN ('pending_review', 'published', 'archived')),
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  moderated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_health_articles_cat_status
  ON public.health_articles (category, moderation_status);

-- 11. PROVIDER VERIFICATIONS AUDIT LOG
CREATE TABLE IF NOT EXISTS public.provider_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('doctor', 'hospital', 'clinic', 'diagnostic_center', 'healthcare_service')),
  entity_id TEXT NOT NULL,
  entity_name TEXT NOT NULL,
  previous_status TEXT NOT NULL DEFAULT 'unverified',
  new_status TEXT NOT NULL CHECK (new_status IN ('unverified', 'pending_review', 'verified', 'suspended')),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  review_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 12. UPDATED_AT TRIGGERS
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'doctors',
    'hospitals',
    'clinics',
    'diagnostic_centers',
    'healthcare_services',
    'patient_profiles',
    'appointments',
    'health_articles'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END $$;

-- ============================================================================
-- 13. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagnostic_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healthcare_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_verifications ENABLE ROW LEVEL SECURITY;

-- Publicly readable published provider directories; moderator/admin writes
CREATE POLICY "Published doctors readable" ON public.doctors
  FOR SELECT USING (is_published = TRUE OR public.is_banglaverse_moderator(auth.uid()));
CREATE POLICY "Moderators manage doctors" ON public.doctors
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- Doctor credentials: public can only read VERIFIED credentials; moderators see/manage all
CREATE POLICY "Verified credentials readable" ON public.doctor_credentials
  FOR SELECT USING (is_verified = TRUE OR public.is_banglaverse_moderator(auth.uid()));
CREATE POLICY "Moderators manage doctor credentials" ON public.doctor_credentials
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

CREATE POLICY "Published hospitals readable" ON public.hospitals
  FOR SELECT USING (is_published = TRUE OR public.is_banglaverse_moderator(auth.uid()));
CREATE POLICY "Moderators manage hospitals" ON public.hospitals
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

CREATE POLICY "Published clinics readable" ON public.clinics
  FOR SELECT USING (is_published = TRUE OR public.is_banglaverse_moderator(auth.uid()));
CREATE POLICY "Moderators manage clinics" ON public.clinics
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

CREATE POLICY "Published diagnostic centers readable" ON public.diagnostic_centers
  FOR SELECT USING (is_published = TRUE OR public.is_banglaverse_moderator(auth.uid()));
CREATE POLICY "Moderators manage diagnostic centers" ON public.diagnostic_centers
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

CREATE POLICY "Published healthcare services readable" ON public.healthcare_services
  FOR SELECT USING (is_published = TRUE OR public.is_banglaverse_moderator(auth.uid()));
CREATE POLICY "Moderators manage healthcare services" ON public.healthcare_services
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- PATIENT PROFILES: STRICTLY PRIVATE (Owner only; never publicly exposed)
CREATE POLICY "Patient reads own profile only" ON public.patient_profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Patient inserts own profile" ON public.patient_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Patient updates own profile" ON public.patient_profiles
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- APPOINTMENTS: Strictly scoped to owning patient + authorized healthcare admin/moderator
-- Patients can ONLY insert with status = 'pending_confirmation' (cannot self-confirm!)
CREATE POLICY "Appointments scoped read" ON public.appointments
  FOR SELECT USING (
    auth.uid() = patient_user_id
    OR public.is_banglaverse_moderator(auth.uid())
  );
CREATE POLICY "Patient submits pending appointment request" ON public.appointments
  FOR INSERT WITH CHECK (
    auth.uid() = patient_user_id
    AND status = 'pending_confirmation'
  );
CREATE POLICY "Patient cancels own appointment" ON public.appointments
  FOR UPDATE USING (auth.uid() = patient_user_id)
  WITH CHECK (
    auth.uid() = patient_user_id
    AND status = 'cancelled'
  );
CREATE POLICY "Moderators manage appointment confirmations" ON public.appointments
  FOR UPDATE USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- SAVED DOCTORS: Strictly owner-only
CREATE POLICY "Saved doctors owner only" ON public.saved_doctors
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- HEALTH ARTICLES: Published articles readable by all; moderators manage moderation
CREATE POLICY "Published health articles readable" ON public.health_articles
  FOR SELECT USING (moderation_status = 'published' OR public.is_banglaverse_moderator(auth.uid()));
CREATE POLICY "Moderators manage health articles" ON public.health_articles
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- PROVIDER VERIFICATIONS AUDIT LOG: Moderators/admins only
CREATE POLICY "Moderators read and write verification logs" ON public.provider_verifications
  FOR ALL USING (public.is_banglaverse_moderator(auth.uid()))
  WITH CHECK (public.is_banglaverse_moderator(auth.uid()));

-- 14. Mark all four BANGLAVERSE modules active in site_settings
UPDATE public.site_settings
SET value = jsonb_set(value, '{digital-doctor-khana}', '"active"'::jsonb, true)
WHERE key = 'active_modules';
