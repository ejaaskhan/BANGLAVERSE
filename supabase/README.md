# BANGLAVERSE — Supabase Database Setup & Migration Guide

BANGLAVERSE uses PostgreSQL on **Supabase** with Row Level Security (RLS) enforced on every table and storage bucket.

## Step 1: Create Your Supabase Project
1. Sign in to [supabase.com](https://supabase.com) and create a new project (choose a region close to Bangladesh, such as **Singapore `ap-southeast-1`** or **Mumbai `ap-south-1`**).
2. Navigate to **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL` (and server-side `SUPABASE_URL`)
   - **Publishable / Anon Key** → `VITE_SUPABASE_ANON_KEY`
   - **Service Role Key** (keep strictly server-side, NEVER in `VITE_*`) → `SUPABASE_SERVICE_ROLE_KEY`

## Step 2: Run All 6 Migrations & Official Location Seed in Chronological Order
Open **SQL Editor → New Query** in Supabase and run these files in exact order:

1. `supabase/migrations/20260101000000_banglaverse_foundation.sql`
   - Core tables: `profiles`, `user_roles`, `notifications`, `site_settings`
   - Auto-provisions `profiles`, default `citizen` role, and welcome notification on signup.
2. `supabase/migrations/20260102000000_gramverse_probashi.sql`
   - GRAMVERSE & Probashi Connect tables: `locations`, `local_services`, `community_posts`, `community_events`, `announcements`, `agriculture_resources`, `countries`, `embassy_directory`, `expatriate_profiles`, `support_requests`, `saved_services`, `content_reports`.
3. `supabase/migrations/20260103000000_porashona_360.sql`
   - PORASHONA 360 tables: `student_profiles`, `teacher_profiles`, `parent_student_links`, `classes`, `subjects`, `chapters`, `lessons`, `learning_materials`, `quizzes`, `questions`, `question_answer_keys` (isolated from students), `quiz_attempts`, `learning_progress`, `ai_conversations`, `saved_learning_resources` + `grade_porashona_quiz()` RPC.
4. `supabase/migrations/20260104000000_digital_doctor_khana.sql`
   - Digital Doctor Khana tables: `doctors`, `doctor_credentials`, `hospitals`, `clinics`, `diagnostic_centers`, `healthcare_services`, `patient_profiles`, `appointments`, `saved_doctors`, `health_articles`, `provider_verifications`.
5. `supabase/migrations/20260105000000_banglaverse_central_integration.sql`
   - Expands `banglaverse_role` enum to cover all 10 ecosystem roles (`citizen`, `contributor`, `student`, `teacher`, `parent`, `healthcare_provider`, `local_service_provider`, `moderator`, `admin`, `super_admin`).
   - Hardens `user_roles` RLS so only `super_admin` can grant/revoke `admin` or `super_admin`.
   - Adds append-only `admin_audit_logs`, notification categories (`appointment`, `learning`, `community`, `service_request`, `announcement`, `system`), and secure owner-scoped Storage buckets (`banglaverse-avatars`, `banglaverse-learning-materials`, `banglaverse-private-docs`).
6. `supabase/migrations/20260106000000_bangladesh_national_locations.sql`
   - Creates all 15 normalized Bangladesh National Location tables (`divisions`, `districts`, `upazilas`, `city_corporations`, `municipalities`, `thanas`, `unions`, `local_governments`, `wards`, `mouzas`, `villages`, `mahallas`, `localities`, `location_data_sources`, `location_import_logs`) with BBS geocodes, parent-ID/search indexes, and Admin-only write RLS.
   - Adds relational location foreign key columns and `formatted_address_bn` / `formatted_address_en` to `public.profiles`.
7. `supabase/seeds/20260106000001_seed_bangladesh_locations.sql`
   - Idempotently seeds all verified official Bangladesh records (8 Divisions, 64 Districts, 495 Upazilas, 12 City Corporations, 309 Municipalities, 66 Thanas, 4,540 Unions, 4,861 Local Governments, 285 Urban Wards, and 1,349 Postal Localities).
   - Remaining BBS Census deep records (Villages, Mouzas, Rural Wards, Mahallas) can be imported cleanly via `/admin` → **Location Management** → **Bulk Importer** (CSV, Excel `.xlsx`, or JSON).

## Step 3: Assign Your Initial Super Admin Account
Regular users can never grant themselves privileged roles. After signing up with your primary administrator account in the app, promote that user once via the Supabase SQL Editor:

```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'super_admin'::public.banglaverse_role
FROM auth.users
WHERE email = 'your-admin-email@example.com'
ON CONFLICT (user_id, role) DO NOTHING;
```

## Step 4: Configure Auth Redirect URLs
In **Authentication → URL Configuration**:
- Set **Site URL** to your production domain (e.g., `https://your-domain.vercel.app`).
- Add Redirect URLs:
  - `http://localhost:3000/dashboard`
  - `http://localhost:3000/login`
  - `https://your-domain.vercel.app/dashboard`
  - `https://your-domain.vercel.app/login`
