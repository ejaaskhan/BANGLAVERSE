-- ============================================================================
-- BANGLAVERSE — Master Prompt 3 Migration: PORASHONA 360 AI Education Platform
-- Preserves all foundation, GRAMVERSE, and Probashi Connect tables.
-- Adds:
--   - Extended banglaverse_role enum ('student', 'teacher', 'parent')
--   - student_profiles, teacher_profiles, parent_student_links, student_attendance
--   - classes, subjects, chapters, lessons, learning_materials, saved_study_resources
--   - quizzes, questions, quiz_attempts, student_progress, ai_conversations
--   - Safe view: public.student_quiz_questions (omits correct_option & explanations)
--   - SECURITY DEFINER RPC: public.submit_quiz_attempt(...) for leak-proof grading
--   - Strict Row Level Security & explicit parent-student link isolation
-- ============================================================================

-- 1. Extend existing banglaverse_role enum safely
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'student';
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'teacher';
ALTER TYPE public.banglaverse_role ADD VALUE IF NOT EXISTS 'parent';

-- 2. Security-definer role helper functions (avoid recursive RLS checks)
CREATE OR REPLACE FUNCTION public.has_banglaverse_role(check_user_id UUID, target_role public.banglaverse_role)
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
      AND role = target_role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_porashona_educator(check_user_id UUID)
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
      AND role IN ('teacher', 'admin')
  );
$$;

-- 3. ACADEMIC CATALOG TABLES
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  level_group TEXT NOT NULL CHECK (level_group IN ('primary', 'junior', 'secondary', 'higher_secondary', 'admission')),
  grade_number SMALLINT NOT NULL CHECK (grade_number BETWEEN 1 AND 13),
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_bn TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  code TEXT NOT NULL DEFAULT '',
  name_bn TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_bn TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  accent_key TEXT NOT NULL DEFAULT 'green',
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (class_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_subjects_class ON public.subjects (class_id, sort_order);

CREATE TABLE IF NOT EXISTS public.chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  chapter_number SMALLINT NOT NULL DEFAULT 1,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_bn TEXT DEFAULT '',
  summary_en TEXT DEFAULT '',
  estimated_minutes SMALLINT NOT NULL DEFAULT 25,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_chapters_subject ON public.chapters (subject_id, chapter_number);

CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  lesson_order SMALLINT NOT NULL DEFAULT 1,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  content_bn TEXT NOT NULL,
  content_en TEXT NOT NULL,
  key_points_bn JSONB NOT NULL DEFAULT '[]'::jsonb,
  key_points_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  duration_minutes SMALLINT NOT NULL DEFAULT 15,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_lessons_chapter ON public.lessons (chapter_id, lesson_order);

CREATE TABLE IF NOT EXISTS public.learning_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  material_type TEXT NOT NULL CHECK (material_type IN ('note', 'worksheet', 'formula_sheet', 'guide', 'slides')),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_bn TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  body_bn TEXT DEFAULT '',
  body_en TEXT DEFAULT '',
  resource_url TEXT DEFAULT '',
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_learning_materials_subject ON public.learning_materials (subject_id, created_at DESC);

-- 4. STUDENT, TEACHER & PARENT PROFILES + LINKS
CREATE TABLE IF NOT EXISTS public.student_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  grade_number SMALLINT CHECK (grade_number BETWEEN 1 AND 13),
  school_name TEXT DEFAULT '',
  district TEXT DEFAULT '',
  medium TEXT NOT NULL DEFAULT 'bangla' CHECK (medium IN ('bangla', 'english_version', 'madrasa')),
  student_code TEXT NOT NULL UNIQUE DEFAULT ('P360-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  guardian_link_code TEXT NOT NULL UNIQUE DEFAULT ('LINK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  study_goal_minutes SMALLINT NOT NULL DEFAULT 45,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.teacher_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  institution_name TEXT DEFAULT '',
  qualification TEXT DEFAULT '',
  district TEXT DEFAULT '',
  bio_bn TEXT DEFAULT '',
  bio_en TEXT DEFAULT '',
  assigned_class_slugs TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  assigned_subject_names TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.parent_student_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL DEFAULT 'guardian' CHECK (relationship IN ('mother', 'father', 'guardian')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'revoked')),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (parent_user_id, student_user_id),
  CHECK (parent_user_id <> student_user_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_links_parent ON public.parent_student_links (parent_user_id, status);
CREATE INDEX IF NOT EXISTS idx_parent_links_student ON public.parent_student_links (student_user_id, status);

-- Helper: checks whether a parent is explicitly approved to view a student's records
CREATE OR REPLACE FUNCTION public.is_approved_parent_of(p_parent_id UUID, p_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.parent_student_links
    WHERE parent_user_id = p_parent_id
      AND student_user_id = p_student_id
      AND status = 'approved'
  );
$$;

-- 5. QUIZZES, QUESTIONS (PROTECTED KEYS), ATTEMPTS, PROGRESS & ATTENDANCE
CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  mode TEXT NOT NULL DEFAULT 'timed_quiz' CHECK (mode IN ('practice', 'timed_quiz', 'mock_exam')),
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_bn TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  duration_seconds INTEGER NOT NULL DEFAULT 600 CHECK (duration_seconds >= 0),
  pass_percentage SMALLINT NOT NULL DEFAULT 60 CHECK (pass_percentage BETWEEN 1 AND 100),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_quizzes_class_subject ON public.quizzes (class_id, subject_id, mode);

CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_order SMALLINT NOT NULL DEFAULT 1,
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  prompt_bn TEXT NOT NULL,
  prompt_en TEXT NOT NULL,
  options_bn JSONB NOT NULL,
  options_en JSONB NOT NULL,
  correct_option SMALLINT NOT NULL CHECK (correct_option BETWEEN 0 AND 3),
  explanation_bn TEXT NOT NULL DEFAULT '',
  explanation_en TEXT NOT NULL DEFAULT '',
  points SMALLINT NOT NULL DEFAULT 1 CHECK (points >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_questions_quiz ON public.questions (quiz_id, question_order);

CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  student_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 0,
  percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  detailed_feedback JSONB NOT NULL DEFAULT '[]'::jsonb,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student ON public.quiz_attempts (student_user_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz ON public.quiz_attempts (quiz_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.student_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES public.classes(id) ON DELETE SET NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  mastery_percent SMALLINT NOT NULL DEFAULT 0 CHECK (mastery_percent BETWEEN 0 AND 100),
  last_studied_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (student_user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_student_progress_student ON public.student_progress (student_user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.saved_study_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('lesson', 'material', 'quiz')),
  resource_id TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  title_en TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  url_path TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, resource_type, resource_id)
);

CREATE TABLE IF NOT EXISTS public.student_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  recorded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (student_user_id, attendance_date)
);

CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_label TEXT DEFAULT '',
  subject_label TEXT DEFAULT '',
  chapter_label TEXT DEFAULT '',
  mode TEXT NOT NULL DEFAULT 'qa' CHECK (mode IN ('explain', 'qa', 'step_by_step', 'bilingual', 'generate_practice', 'summarize', 'exam_prep')),
  title TEXT NOT NULL DEFAULT 'Study Session',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON public.ai_conversations (user_id, updated_at DESC);

-- 6. SAFE STUDENT-FACING QUESTION VIEW (NEVER EXPOSES ANSWER KEYS OR EXPLANATIONS)
CREATE OR REPLACE VIEW public.student_quiz_questions AS
SELECT
  q.id,
  q.quiz_id,
  q.question_order,
  q.difficulty,
  q.prompt_bn,
  q.prompt_en,
  q.options_bn,
  q.options_en,
  q.points
FROM public.questions q
JOIN public.quizzes z ON z.id = q.quiz_id
WHERE z.is_published = TRUE;

GRANT SELECT ON public.student_quiz_questions TO anon, authenticated;

-- 7. SERVER-SIDE POSTGRESQL QUIZ GRADING RPC (UNLOCKS EXPLANATIONS ONLY ON SUBMISSION)
CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(
  p_quiz_id UUID,
  p_answers JSONB,
  p_duration_seconds INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_quiz RECORD;
  v_q RECORD;
  v_selected INTEGER;
  v_score INTEGER := 0;
  v_max_score INTEGER := 0;
  v_percentage NUMERIC(5,2) := 0;
  v_passed BOOLEAN := FALSE;
  v_feedback JSONB := '[]'::jsonb;
  v_attempt_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to submit quiz attempts.';
  END IF;

  SELECT * INTO v_quiz
  FROM public.quizzes
  WHERE id = p_quiz_id AND is_published = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quiz not found or not published.';
  END IF;

  FOR v_q IN
    SELECT *
    FROM public.questions
    WHERE quiz_id = p_quiz_id
    ORDER BY question_order ASC
  LOOP
    v_max_score := v_max_score + v_q.points;
    v_selected := NULL;
    IF p_answers ? v_q.id::text THEN
      v_selected := (p_answers ->> v_q.id::text)::INTEGER;
    END IF;

    IF v_selected IS NOT NULL AND v_selected = v_q.correct_option THEN
      v_score := v_score + v_q.points;
    END IF;

    v_feedback := v_feedback || jsonb_build_array(
      jsonb_build_object(
        'question_id', v_q.id,
        'selected_option', v_selected,
        'correct_option', v_q.correct_option,
        'is_correct', (v_selected IS NOT NULL AND v_selected = v_q.correct_option),
        'explanation_bn', v_q.explanation_bn,
        'explanation_en', v_q.explanation_en,
        'points', v_q.points
      )
    );
  END LOOP;

  IF v_max_score > 0 THEN
    v_percentage := round((v_score::numeric / v_max_score::numeric) * 100, 2);
  END IF;
  v_passed := v_percentage >= v_quiz.pass_percentage;

  INSERT INTO public.quiz_attempts (
    quiz_id,
    student_user_id,
    answers,
    score,
    max_score,
    percentage,
    passed,
    duration_seconds,
    detailed_feedback
  )
  VALUES (
    p_quiz_id,
    v_user_id,
    COALESCE(p_answers, '{}'::jsonb),
    v_score,
    v_max_score,
    v_percentage,
    v_passed,
    GREATEST(COALESCE(p_duration_seconds, 0), 0),
    v_feedback
  )
  RETURNING id INTO v_attempt_id;

  RETURN jsonb_build_object(
    'attempt_id', v_attempt_id,
    'quiz_id', p_quiz_id,
    'score', v_score,
    'max_score', v_max_score,
    'percentage', v_percentage,
    'passed', v_passed,
    'detailed_feedback', v_feedback
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_quiz_attempt(UUID, JSONB, INTEGER) TO authenticated;

-- 8. UPDATED_AT TRIGGERS
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'classes',
    'subjects',
    'chapters',
    'lessons',
    'learning_materials',
    'student_profiles',
    'teacher_profiles',
    'parent_student_links',
    'quizzes',
    'student_progress',
    'ai_conversations'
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
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_study_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;

-- Catalog tables: published content readable by all; educators/admins write
CREATE POLICY "Published classes readable" ON public.classes
  FOR SELECT USING (is_published = TRUE OR public.is_porashona_educator(auth.uid()));
CREATE POLICY "Admins manage classes" ON public.classes
  FOR ALL USING (public.is_banglaverse_admin(auth.uid()))
  WITH CHECK (public.is_banglaverse_admin(auth.uid()));

CREATE POLICY "Published subjects readable" ON public.subjects
  FOR SELECT USING (is_published = TRUE OR public.is_porashona_educator(auth.uid()));
CREATE POLICY "Educators manage subjects" ON public.subjects
  FOR ALL USING (public.is_porashona_educator(auth.uid()))
  WITH CHECK (public.is_porashona_educator(auth.uid()));

CREATE POLICY "Published chapters readable" ON public.chapters
  FOR SELECT USING (is_published = TRUE OR public.is_porashona_educator(auth.uid()));
CREATE POLICY "Educators manage chapters" ON public.chapters
  FOR ALL USING (public.is_porashona_educator(auth.uid()))
  WITH CHECK (public.is_porashona_educator(auth.uid()));

CREATE POLICY "Published lessons readable" ON public.lessons
  FOR SELECT USING (is_published = TRUE OR public.is_porashona_educator(auth.uid()));
CREATE POLICY "Educators manage lessons" ON public.lessons
  FOR ALL USING (public.is_porashona_educator(auth.uid()))
  WITH CHECK (public.is_porashona_educator(auth.uid()));

CREATE POLICY "Published materials readable" ON public.learning_materials
  FOR SELECT USING (is_published = TRUE OR public.is_porashona_educator(auth.uid()));
CREATE POLICY "Educators manage materials" ON public.learning_materials
  FOR ALL USING (public.is_porashona_educator(auth.uid()))
  WITH CHECK (public.is_porashona_educator(auth.uid()));

-- Student profiles: owner, explicitly approved parent, teachers, or admins
CREATE POLICY "Student profile scoped read" ON public.student_profiles
  FOR SELECT USING (
    auth.uid() = user_id
    OR public.is_approved_parent_of(auth.uid(), user_id)
    OR public.is_porashona_educator(auth.uid())
  );
CREATE POLICY "Students manage own profile" ON public.student_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Students update own profile" ON public.student_profiles
  FOR UPDATE USING (auth.uid() = user_id OR public.is_banglaverse_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_banglaverse_admin(auth.uid()));

-- Teacher profiles: verified teachers readable by authenticated users; owner/admin writes
CREATE POLICY "Teacher profile read" ON public.teacher_profiles
  FOR SELECT USING (
    verification_status = 'verified'
    OR auth.uid() = user_id
    OR public.is_banglaverse_admin(auth.uid())
  );
CREATE POLICY "Teacher creates own profile" ON public.teacher_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Teacher updates own profile" ON public.teacher_profiles
  FOR UPDATE USING (auth.uid() = user_id OR public.is_banglaverse_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_banglaverse_admin(auth.uid()));

-- Parent-student links: strictly scoped to linked parent, student, or admin
CREATE POLICY "Parent links scoped read" ON public.parent_student_links
  FOR SELECT USING (
    auth.uid() = parent_user_id
    OR auth.uid() = student_user_id
    OR public.is_banglaverse_admin(auth.uid())
  );
CREATE POLICY "Parent initiates link request" ON public.parent_student_links
  FOR INSERT WITH CHECK (
    auth.uid() = parent_user_id
    AND status = 'pending'
  );
CREATE POLICY "Student or admin approves/revokes parent link" ON public.parent_student_links
  FOR UPDATE USING (
    auth.uid() = student_user_id
    OR public.is_banglaverse_admin(auth.uid())
  )
  WITH CHECK (
    auth.uid() = student_user_id
    OR public.is_banglaverse_admin(auth.uid())
  );

-- Quizzes & Questions (CRITICAL: students NEVER read questions table directly; use student_quiz_questions view)
CREATE POLICY "Published quizzes readable" ON public.quizzes
  FOR SELECT USING (is_published = TRUE OR public.is_porashona_educator(auth.uid()));
CREATE POLICY "Educators manage quizzes" ON public.quizzes
  FOR ALL USING (public.is_porashona_educator(auth.uid()))
  WITH CHECK (public.is_porashona_educator(auth.uid()));

CREATE POLICY "Educators only read full questions with answer keys" ON public.questions
  FOR SELECT USING (public.is_porashona_educator(auth.uid()));
CREATE POLICY "Educators manage questions" ON public.questions
  FOR ALL USING (public.is_porashona_educator(auth.uid()))
  WITH CHECK (public.is_porashona_educator(auth.uid()));

-- Quiz attempts: student, approved parent, or educator/admin (writes go through submit_quiz_attempt RPC)
CREATE POLICY "Quiz attempts scoped read" ON public.quiz_attempts
  FOR SELECT USING (
    auth.uid() = student_user_id
    OR public.is_approved_parent_of(auth.uid(), student_user_id)
    OR public.is_porashona_educator(auth.uid())
  );

-- Student progress: student owns writes; approved parent and educator can read
CREATE POLICY "Student progress scoped read" ON public.student_progress
  FOR SELECT USING (
    auth.uid() = student_user_id
    OR public.is_approved_parent_of(auth.uid(), student_user_id)
    OR public.is_porashona_educator(auth.uid())
  );
CREATE POLICY "Students upsert own progress" ON public.student_progress
  FOR INSERT WITH CHECK (auth.uid() = student_user_id);
CREATE POLICY "Students update own progress" ON public.student_progress
  FOR UPDATE USING (auth.uid() = student_user_id)
  WITH CHECK (auth.uid() = student_user_id);

-- Saved study resources: strictly user-owned
CREATE POLICY "Saved study resources owner only" ON public.saved_study_resources
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Student attendance: student, approved parent, or educator read; educator writes
CREATE POLICY "Attendance scoped read" ON public.student_attendance
  FOR SELECT USING (
    auth.uid() = student_user_id
    OR public.is_approved_parent_of(auth.uid(), student_user_id)
    OR public.is_porashona_educator(auth.uid())
  );
CREATE POLICY "Educators manage attendance" ON public.student_attendance
  FOR ALL USING (public.is_porashona_educator(auth.uid()))
  WITH CHECK (public.is_porashona_educator(auth.uid()));

-- AI conversations: strictly user-owned
CREATE POLICY "AI conversations owner only" ON public.ai_conversations
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 10. Update active_modules site setting to mark porashona-360 active
UPDATE public.site_settings
SET value = jsonb_set(
  jsonb_set(
    jsonb_set(value, '{gramverse}', '"active"'::jsonb, true),
    '{probashi-connect}', '"active"'::jsonb, true
  ),
  '{porashona-360}', '"active"'::jsonb, true
)
WHERE key = 'active_modules';
