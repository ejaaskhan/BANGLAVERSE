export type EducationLevelGroup = 'primary' | 'junior' | 'secondary' | 'higher_secondary' | 'admission';

export type QuizMode = 'practice' | 'timed_quiz' | 'mock_exam';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export type StudyMaterialType = 'note' | 'worksheet' | 'formula_sheet' | 'guide' | 'slides';

export type AiTutorMode =
  | 'explain'
  | 'qa'
  | 'step_by_step'
  | 'bilingual'
  | 'generate_practice'
  | 'summarize'
  | 'exam_prep';

export interface PorashonaClass {
  id: string;
  slug: string;
  level_group: EducationLevelGroup;
  grade_number: number;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  is_sample: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface PorashonaSubject {
  id: string;
  class_id: string;
  slug: string;
  code: string;
  name_bn: string;
  name_en: string;
  description_bn: string;
  description_en: string;
  accent_key: 'green' | 'navy' | 'cyan' | 'amber';
  is_sample: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface PorashonaChapter {
  id: string;
  subject_id: string;
  chapter_number: number;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  estimated_minutes: number;
  is_sample: boolean;
  is_published: boolean;
}

export interface InlinePracticeQuestion {
  id: string;
  prompt_bn: string;
  prompt_en: string;
  options_bn: string[];
  options_en: string[];
  correct_option: number;
  explanation_bn: string;
  explanation_en: string;
}

export interface PorashonaLesson {
  id: string;
  chapter_id: string;
  lesson_order: number;
  title_bn: string;
  title_en: string;
  content_bn: string;
  content_en: string;
  key_points_bn: string[];
  key_points_en: string[];
  practice_questions?: InlinePracticeQuestion[];
  duration_minutes: number;
  is_sample: boolean;
  is_published: boolean;
}

export interface LearningMaterial {
  id: string;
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
  resource_url: string;
  author_name?: string;
  is_sample: boolean;
  is_published: boolean;
  created_at: string;
}

/**
 * Student-facing quiz metadata (never includes answer keys).
 */
export interface QuizSummary {
  id: string;
  class_id: string;
  grade_number: number;
  subject_id: string;
  subject_name_bn: string;
  subject_name_en: string;
  chapter_id: string | null;
  mode: QuizMode;
  difficulty: QuizDifficulty;
  title_bn: string;
  title_en: string;
  description_bn: string;
  description_en: string;
  duration_seconds: number;
  pass_percentage: number;
  question_count: number;
  is_sample: boolean;
}

/**
 * Student-facing question sent BEFORE submission.
 * Deliberately omits correct_option and explanation fields.
 */
export interface PublicQuizQuestion {
  id: string;
  quiz_id: string;
  question_order: number;
  difficulty: QuizDifficulty;
  prompt_bn: string;
  prompt_en: string;
  options_bn: string[];
  options_en: string[];
  points: number;
}

export interface GradedQuestionFeedback {
  question_id: string;
  selected_option: number | null;
  correct_option: number;
  is_correct: boolean;
  explanation_bn: string;
  explanation_en: string;
  points: number;
}

export interface QuizSubmissionResult {
  attempt_id: string;
  quiz_id: string;
  quiz_title_bn: string;
  quiz_title_en: string;
  subject_name_bn: string;
  subject_name_en: string;
  mode: QuizMode;
  difficulty: QuizDifficulty;
  score: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  duration_seconds: number;
  submitted_at: string;
  detailed_feedback: GradedQuestionFeedback[];
}

export interface StudentProfileRecord {
  user_id: string;
  full_name: string;
  class_id: string | null;
  grade_number: number;
  school_name: string;
  district: string;
  medium: 'bangla' | 'english_version' | 'madrasa';
  student_code: string;
  guardian_link_code: string;
  study_goal_minutes: number;
}

export interface TeacherProfileRecord {
  user_id: string;
  full_name: string;
  institution_name: string;
  qualification: string;
  district: string;
  bio_bn: string;
  bio_en: string;
  assigned_class_slugs: string[];
  assigned_subject_names: string[];
  verification_status: 'pending' | 'verified' | 'suspended';
}

export interface ParentStudentLinkRecord {
  id: string;
  parent_user_id: string;
  student_user_id: string;
  student_name: string;
  student_code: string;
  grade_number: number;
  school_name: string;
  relationship: 'mother' | 'father' | 'guardian';
  status: 'pending' | 'approved' | 'revoked';
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  student_user_id: string;
  attendance_date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  note: string;
}

export interface SavedStudyResource {
  id: string;
  resource_type: 'lesson' | 'material' | 'quiz';
  resource_id: string;
  title_bn: string;
  title_en: string;
  subtitle: string;
  url_path: string;
  created_at: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode: AiTutorMode;
  timestamp: string;
  practiceQuestions?: GeneratedPracticeQuestion[];
}

export interface GeneratedPracticeQuestion {
  prompt_bn: string;
  prompt_en: string;
  options_bn: string[];
  options_en: string[];
  hint_bn: string;
  hint_en: string;
  answer_explanation_bn: string;
  answer_explanation_en: string;
}

export interface AiConversationRecord {
  id: string;
  class_label: string;
  subject_label: string;
  chapter_label: string;
  mode: AiTutorMode;
  title: string;
  messages: AiChatMessage[];
  updated_at: string;
}
