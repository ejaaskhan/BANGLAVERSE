import { isSupabaseConfigured, supabase } from './supabase';
import {
  SAMPLE_ATTEMPT_HISTORY,
  SAMPLE_ATTENDANCE,
  SAMPLE_CHAPTERS,
  SAMPLE_CLASSES,
  SAMPLE_LESSONS,
  SAMPLE_MATERIALS,
  SAMPLE_PARENT_LINKS,
  SAMPLE_STUDENT_PROFILE,
  SAMPLE_SUBJECTS,
  SAMPLE_TEACHER_PROFILES,
} from '../data/porashonaData';
import type {
  AiChatMessage,
  AiConversationRecord,
  AiTutorMode,
  AttendanceRecord,
  GeneratedPracticeQuestion,
  LearningMaterial,
  ParentStudentLinkRecord,
  PorashonaChapter,
  PorashonaClass,
  PorashonaLesson,
  PorashonaSubject,
  PublicQuizQuestion,
  QuizDifficulty,
  QuizMode,
  QuizSubmissionResult,
  QuizSummary,
  SavedStudyResource,
  StudentProfileRecord,
  StudyMaterialType,
  TeacherProfileRecord,
} from '../types/porashona';

const LOCAL_COMPLETED_LESSONS_KEY = 'banglaverse_p360_completed_lessons';
const LOCAL_SAVED_KEY = 'banglaverse_p360_saved_resources';
const LOCAL_ATTEMPTS_KEY = 'banglaverse_p360_quiz_attempts';
const LOCAL_STUDENT_PROFILE_KEY = 'banglaverse_p360_student_profile';

export interface PorashonaCatalogBundle {
  classes: PorashonaClass[];
  subjects: PorashonaSubject[];
  chapters: PorashonaChapter[];
  lessons: PorashonaLesson[];
  materials: LearningMaterial[];
  source: 'supabase' | 'sample';
}

export async function fetchPorashonaCatalog(): Promise<PorashonaCatalogBundle> {
  if (isSupabaseConfigured && supabase) {
    const [clsRes, subjRes, chapRes, lesRes, matRes] = await Promise.all([
      supabase.from('classes').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      supabase.from('subjects').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      supabase.from('chapters').select('*').eq('is_published', true).order('chapter_number', { ascending: true }),
      supabase.from('lessons').select('*').eq('is_published', true).order('lesson_order', { ascending: true }),
      supabase
        .from('learning_materials')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false }),
    ]);

    if (!clsRes.error && clsRes.data && clsRes.data.length > 0) {
      return {
        classes: clsRes.data as PorashonaClass[],
        subjects: (subjRes.data ?? []) as PorashonaSubject[],
        chapters: (chapRes.data ?? []) as PorashonaChapter[],
        lessons: (lesRes.data ?? []) as PorashonaLesson[],
        materials: (matRes.data ?? []) as LearningMaterial[],
        source: 'supabase',
      };
    }
  }

  return {
    classes: SAMPLE_CLASSES,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    lessons: SAMPLE_LESSONS,
    materials: SAMPLE_MATERIALS,
    source: 'sample',
  };
}

// ----------------------------------------------------------------------------
// AI LEARNING ASSISTANT (SERVER-SIDE EXPRESS PROXY — NO BROWSER API KEYS)
// ----------------------------------------------------------------------------
export interface AiStatusResponse {
  configured: boolean;
  model: string | null;
  provider: string;
}

export async function fetchAiAssistantStatus(): Promise<AiStatusResponse> {
  try {
    const res = await fetch('/api/porashona/ai/status');
    if (!res.ok) {
      return { configured: false, model: null, provider: 'unavailable' };
    }
    return (await res.json()) as AiStatusResponse;
  } catch {
    return { configured: false, model: null, provider: 'unavailable' };
  }
}

export interface AiAssistRequestPayload {
  prompt: string;
  mode: AiTutorMode;
  language: 'bn' | 'en';
  classLabel: string;
  subjectLabel: string;
  chapterLabel: string;
  materialText?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface AiAssistResponsePayload {
  reply?: string;
  model?: string;
  mode?: AiTutorMode;
  practiceQuestions?: GeneratedPracticeQuestion[];
  error?: string;
  code?: string;
}

export async function requestAiTutorAssist(
  payload: AiAssistRequestPayload,
): Promise<AiAssistResponsePayload> {
  try {
    const res = await fetch('/api/porashona/ai/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as AiAssistResponsePayload;
    if (!res.ok) {
      return {
        error: data.error || 'AI service returned an error.',
        code: data.code || 'AI_ERROR',
      };
    }
    return data;
  } catch {
    return {
      code: 'NETWORK_ERROR',
      error: 'Unable to reach the Porashona 360 AI server route.',
    };
  }
}

export async function saveAiConversation(
  userId: string | undefined,
  record: {
    class_label: string;
    subject_label: string;
    chapter_label: string;
    mode: AiTutorMode;
    title: string;
    messages: AiChatMessage[];
  },
): Promise<{ savedToSupabase: boolean }> {
  if (isSupabaseConfigured && supabase && userId) {
    const { error } = await supabase.from('ai_conversations').insert({
      user_id: userId,
      class_label: record.class_label,
      subject_label: record.subject_label,
      chapter_label: record.chapter_label,
      mode: record.mode,
      title: record.title.slice(0, 120),
      messages: record.messages,
    });
    if (!error) return { savedToSupabase: true };
  }
  return { savedToSupabase: false };
}

export async function fetchAiConversations(userId?: string): Promise<AiConversationRecord[]> {
  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(12);
    if (!error && data) {
      return data as AiConversationRecord[];
    }
  }
  return [];
}

// ----------------------------------------------------------------------------
// LEAK-PROOF QUIZ & EXAM ENGINE (SERVER-SIDE / SUPABASE RPC GRADING ONLY)
// ----------------------------------------------------------------------------
export async function fetchPublicQuizzes(filters?: {
  grade?: number | null;
  mode?: QuizMode | 'all';
  difficulty?: QuizDifficulty | 'all';
}): Promise<{ quizzes: QuizSummary[]; source: 'supabase' | 'server-sample' }> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('quizzes')
      .select('id, class_id, subject_id, chapter_id, mode, difficulty, title_bn, title_en, description_bn, description_en, duration_seconds, pass_percentage, is_sample')
      .eq('is_published', true);

    if (filters?.mode && filters.mode !== 'all') {
      query = query.eq('mode', filters.mode);
    }
    if (filters?.difficulty && filters.difficulty !== 'all') {
      query = query.eq('difficulty', filters.difficulty);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (!error && data && data.length > 0) {
      const quizzes: QuizSummary[] = data.map((row) => ({
        id: row.id as string,
        class_id: (row.class_id as string) || '',
        grade_number: 8,
        subject_id: (row.subject_id as string) || '',
        subject_name_bn: 'বিষয়ভিত্তিক',
        subject_name_en: 'Subject Assessment',
        chapter_id: (row.chapter_id as string | null) ?? null,
        mode: row.mode as QuizMode,
        difficulty: row.difficulty as QuizDifficulty,
        title_bn: row.title_bn as string,
        title_en: row.title_en as string,
        description_bn: (row.description_bn as string) || '',
        description_en: (row.description_en as string) || '',
        duration_seconds: Number(row.duration_seconds || 0),
        pass_percentage: Number(row.pass_percentage || 60),
        question_count: 0,
        is_sample: Boolean(row.is_sample),
      }));
      return { quizzes, source: 'supabase' };
    }
  }

  const params = new URLSearchParams();
  if (filters?.grade) params.set('grade', String(filters.grade));
  if (filters?.mode && filters.mode !== 'all') params.set('mode', filters.mode);
  if (filters?.difficulty && filters.difficulty !== 'all') params.set('difficulty', filters.difficulty);

  const res = await fetch(`/api/porashona/quizzes?${params.toString()}`);
  if (!res.ok) {
    return { quizzes: [], source: 'server-sample' };
  }
  const json = (await res.json()) as { quizzes: QuizSummary[] };
  return { quizzes: json.quizzes ?? [], source: 'server-sample' };
}

export async function fetchSanitizedQuizSession(
  quizId: string,
  source: 'supabase' | 'server-sample',
): Promise<{ summary: QuizSummary; questions: PublicQuizQuestion[] } | null> {
  if (source === 'supabase' && isSupabaseConfigured && supabase) {
    const [quizRes, qRes] = await Promise.all([
      supabase.from('quizzes').select('*').eq('id', quizId).maybeSingle(),
      // Reads ONLY from student_quiz_questions view (omits correct_option & explanations)
      supabase
        .from('student_quiz_questions')
        .select('*')
        .eq('quiz_id', quizId)
        .order('question_order', { ascending: true }),
    ]);

    if (!quizRes.error && quizRes.data && !qRes.error) {
      const qRows = (qRes.data ?? []) as PublicQuizQuestion[];
      return {
        summary: {
          id: quizRes.data.id as string,
          class_id: (quizRes.data.class_id as string) || '',
          grade_number: 8,
          subject_id: (quizRes.data.subject_id as string) || '',
          subject_name_bn: 'বিষয়ভিত্তিক',
          subject_name_en: 'Subject Assessment',
          chapter_id: (quizRes.data.chapter_id as string | null) ?? null,
          mode: quizRes.data.mode as QuizMode,
          difficulty: quizRes.data.difficulty as QuizDifficulty,
          title_bn: quizRes.data.title_bn as string,
          title_en: quizRes.data.title_en as string,
          description_bn: (quizRes.data.description_bn as string) || '',
          description_en: (quizRes.data.description_en as string) || '',
          duration_seconds: Number(quizRes.data.duration_seconds || 0),
          pass_percentage: Number(quizRes.data.pass_percentage || 60),
          question_count: qRows.length,
          is_sample: Boolean(quizRes.data.is_sample),
        },
        questions: qRows,
      };
    }
  }

  const res = await fetch(`/api/porashona/quizzes/${encodeURIComponent(quizId)}`);
  if (!res.ok) return null;
  return (await res.json()) as { summary: QuizSummary; questions: PublicQuizQuestion[] };
}

export async function submitQuizForGrading(params: {
  quiz: QuizSummary;
  answers: Record<string, number>;
  durationSeconds: number;
  source: 'supabase' | 'server-sample';
}): Promise<QuizSubmissionResult | null> {
  if (params.source === 'supabase' && isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('submit_quiz_attempt', {
      p_quiz_id: params.quiz.id,
      p_answers: params.answers,
      p_duration_seconds: params.durationSeconds,
    });

    if (!error && data) {
      const d = data as Record<string, unknown>;
      return {
        attempt_id: String(d.attempt_id),
        quiz_id: params.quiz.id,
        quiz_title_bn: params.quiz.title_bn,
        quiz_title_en: params.quiz.title_en,
        subject_name_bn: params.quiz.subject_name_bn,
        subject_name_en: params.quiz.subject_name_en,
        mode: params.quiz.mode,
        difficulty: params.quiz.difficulty,
        score: Number(d.score || 0),
        max_score: Number(d.max_score || 0),
        percentage: Number(d.percentage || 0),
        passed: Boolean(d.passed),
        duration_seconds: params.durationSeconds,
        submitted_at: new Date().toISOString(),
        detailed_feedback: (d.detailed_feedback as QuizSubmissionResult['detailed_feedback']) ?? [],
      };
    }
  }

  const res = await fetch(`/api/porashona/quizzes/${encodeURIComponent(params.quiz.id)}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      answers: params.answers,
      durationSeconds: params.durationSeconds,
    }),
  });

  if (!res.ok) return null;
  const json = (await res.json()) as { result: QuizSubmissionResult };
  if (json.result) {
    recordLocalAttempt(json.result);
  }
  return json.result;
}

// ----------------------------------------------------------------------------
// STUDENT PROGRESS, BOOKMARKS, PROFILE & ATTEMPT HISTORY
// ----------------------------------------------------------------------------
export function loadCompletedLessonIds(): string[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_COMPLETED_LESSONS_KEY);
    if (!raw) return ['les-c5-sci-1', 'les-c7-math-1'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return ['les-c5-sci-1', 'les-c7-math-1'];
  }
}

export async function toggleLessonCompleted(
  lesson: PorashonaLesson,
  userId?: string,
  meta?: { class_id?: string | null; subject_id?: string | null; chapter_id?: string | null },
): Promise<string[]> {
  const current = loadCompletedLessonIds();
  const exists = current.includes(lesson.id);
  const next = exists ? current.filter((id) => id !== lesson.id) : [...current, lesson.id];

  try {
    window.localStorage.setItem(LOCAL_COMPLETED_LESSONS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }

  if (isSupabaseConfigured && supabase && userId) {
    await supabase.from('student_progress').upsert(
      {
        student_user_id: userId,
        class_id: meta?.class_id ?? null,
        subject_id: meta?.subject_id ?? null,
        chapter_id: meta?.chapter_id ?? lesson.chapter_id,
        lesson_id: lesson.id,
        status: exists ? 'in_progress' : 'completed',
        mastery_percent: exists ? 50 : 100,
        last_studied_at: new Date().toISOString(),
      },
      { onConflict: 'student_user_id,lesson_id' },
    );
  }

  return next;
}

export function loadLocalSavedStudyResources(): SavedStudyResource[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedStudyResource[]) : [];
  } catch {
    return [];
  }
}

export async function toggleSavedStudyResource(
  item: Omit<SavedStudyResource, 'id' | 'created_at'>,
  userId?: string,
): Promise<SavedStudyResource[]> {
  const current = loadLocalSavedStudyResources();
  const exists = current.find(
    (s) => s.resource_type === item.resource_type && s.resource_id === item.resource_id,
  );
  const next = exists
    ? current.filter(
        (s) => !(s.resource_type === item.resource_type && s.resource_id === item.resource_id),
      )
    : [
        {
          ...item,
          id: `saved-${Date.now()}`,
          created_at: new Date().toISOString(),
        },
        ...current,
      ];

  try {
    window.localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }

  if (isSupabaseConfigured && supabase && userId) {
    if (exists) {
      await supabase
        .from('saved_study_resources')
        .delete()
        .eq('user_id', userId)
        .eq('resource_type', item.resource_type)
        .eq('resource_id', item.resource_id);
    } else {
      await supabase.from('saved_study_resources').upsert(
        {
          user_id: userId,
          resource_type: item.resource_type,
          resource_id: item.resource_id,
          title_bn: item.title_bn,
          title_en: item.title_en,
          subtitle: item.subtitle,
          url_path: item.url_path,
        },
        { onConflict: 'user_id,resource_type,resource_id' },
      );
    }
  }

  return next;
}

function recordLocalAttempt(result: QuizSubmissionResult): void {
  try {
    const existing = loadQuizAttemptHistorySync();
    const next = [result, ...existing].slice(0, 25);
    window.localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function loadQuizAttemptHistorySync(): QuizSubmissionResult[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_ATTEMPTS_KEY);
    if (!raw) return SAMPLE_ATTEMPT_HISTORY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QuizSubmissionResult[]) : SAMPLE_ATTEMPT_HISTORY;
  } catch {
    return SAMPLE_ATTEMPT_HISTORY;
  }
}

export async function fetchStudentProfile(userId?: string): Promise<StudentProfileRecord> {
  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('student_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (!error && data) {
      return data as StudentProfileRecord;
    }
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STUDENT_PROFILE_KEY);
    if (raw) {
      return JSON.parse(raw) as StudentProfileRecord;
    }
  } catch {
    // ignore
  }
  return SAMPLE_STUDENT_PROFILE;
}

export async function upsertStudentProfile(
  profile: Partial<StudentProfileRecord> & { full_name: string; grade_number: number },
  userId?: string,
): Promise<{ record: StudentProfileRecord; persistedToSupabase: boolean; error?: string }> {
  const existing = await fetchStudentProfile(userId);
  const next: StudentProfileRecord = {
    ...existing,
    ...profile,
    user_id: userId || existing.user_id,
    class_id: profile.class_id ?? `class-${profile.grade_number}`,
  };

  try {
    window.localStorage.setItem(LOCAL_STUDENT_PROFILE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }

  if (isSupabaseConfigured && supabase && userId) {
    const { error } = await supabase.from('student_profiles').upsert(
      {
        user_id: userId,
        full_name: next.full_name,
        grade_number: next.grade_number,
        school_name: next.school_name,
        district: next.district,
        medium: next.medium,
        study_goal_minutes: next.study_goal_minutes,
      },
      { onConflict: 'user_id' },
    );
    if (error) {
      return { record: next, persistedToSupabase: false, error: error.message };
    }
    return { record: next, persistedToSupabase: true };
  }

  return { record: next, persistedToSupabase: false };
}

// ----------------------------------------------------------------------------
// TEACHER, PARENT & ADMIN HELPERS
// ----------------------------------------------------------------------------
export async function fetchTeacherProfiles(): Promise<{
  teachers: TeacherProfileRecord[];
  source: 'supabase' | 'sample';
}> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('teacher_profiles').select('*');
    if (!error && data && data.length > 0) {
      return { teachers: data as TeacherProfileRecord[], source: 'supabase' };
    }
  }
  return { teachers: SAMPLE_TEACHER_PROFILES, source: 'sample' };
}

export async function publishLearningMaterial(
  input: {
    class_id: string | null;
    subject_id: string | null;
    chapter_id: string | null;
    material_type: StudyMaterialType;
    title_bn: string;
    title_en: string;
    description_bn: string;
    description_en: string;
    body_bn: string;
    body_en: string;
    author_name: string;
  },
  userId?: string,
): Promise<{ material: LearningMaterial; persistedToSupabase: boolean; error?: string }> {
  const created: LearningMaterial = {
    id: `mat-${Date.now()}`,
    ...input,
    resource_url: '',
    is_sample: !isSupabaseConfigured,
    is_published: true,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('learning_materials')
      .insert({
        material_type: input.material_type,
        title_bn: input.title_bn,
        title_en: input.title_en,
        description_bn: input.description_bn,
        description_en: input.description_en,
        body_bn: input.body_bn,
        body_en: input.body_en,
        uploaded_by: userId,
        is_sample: false,
        is_published: true,
      })
      .select()
      .maybeSingle();

    if (error) {
      return { material: created, persistedToSupabase: false, error: error.message };
    }
    if (data) {
      return { material: data as LearningMaterial, persistedToSupabase: true };
    }
  }

  return { material: created, persistedToSupabase: false };
}

export async function fetchLinkedStudentsForParent(userId?: string): Promise<{
  links: ParentStudentLinkRecord[];
  attendance: AttendanceRecord[];
  source: 'supabase' | 'sample';
}> {
  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('parent_student_links')
      .select('*')
      .eq('parent_user_id', userId);

    if (!error && data) {
      const approvedStudentIds = data
        .filter((l) => l.status === 'approved')
        .map((l) => l.student_user_id as string);

      let attendanceRows: AttendanceRecord[] = [];
      if (approvedStudentIds.length > 0) {
        const attRes = await supabase
          .from('student_attendance')
          .select('*')
          .in('student_user_id', approvedStudentIds)
          .order('attendance_date', { ascending: false })
          .limit(20);
        if (!attRes.error && attRes.data) {
          attendanceRows = attRes.data as AttendanceRecord[];
        }
      }

      const links: ParentStudentLinkRecord[] = data.map((row) => ({
        id: row.id as string,
        parent_user_id: row.parent_user_id as string,
        student_user_id: row.student_user_id as string,
        student_name: 'Linked Student',
        student_code: (row.student_user_id as string).slice(0, 8),
        grade_number: 8,
        school_name: '',
        relationship: row.relationship as 'mother' | 'father' | 'guardian',
        status: row.status as 'pending' | 'approved' | 'revoked',
        created_at: row.created_at as string,
      }));

      return { links, attendance: attendanceRows, source: 'supabase' };
    }
  }

  return {
    links: SAMPLE_PARENT_LINKS,
    attendance: SAMPLE_ATTENDANCE,
    source: 'sample',
  };
}
