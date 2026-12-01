import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardPlus,
  FilePlus2,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { PorashonaShell } from '../../components/PorashonaShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  fetchPorashonaCatalog,
  fetchTeacherProfiles,
  loadQuizAttemptHistorySync,
  publishLearningMaterial,
  type PorashonaCatalogBundle,
} from '../../lib/porashonaRepo';
import type {
  LearningMaterial,
  QuizDifficulty,
  QuizMode,
  StudyMaterialType,
  TeacherProfileRecord,
} from '../../types/porashona';

type TeacherTab = 'profile' | 'materials' | 'quizzes' | 'performance';

export function PorashonaTeacherPage() {
  const { language } = useLanguage();
  const { user, roles } = useAuth();
  const bn = language === 'bn';

  const hasLiveTeacherAccess =
    !isSupabaseConfigured || roles.includes('teacher') || roles.includes('admin');

  const [tab, setTab] = useState<TeacherTab>('materials');
  const [catalog, setCatalog] = useState<PorashonaCatalogBundle | null>(null);
  const [teachers, setTeachers] = useState<TeacherProfileRecord[]>([]);
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);

  // Material upload form state
  const [matType, setMatType] = useState<StudyMaterialType>('note');
  const [matClassId, setMatClassId] = useState('class-8');
  const [matTitleBn, setMatTitleBn] = useState('');
  const [matTitleEn, setMatTitleEn] = useState('');
  const [matBodyBn, setMatBodyBn] = useState('');
  const [matBodyEn, setMatBodyEn] = useState('');
  const [matNotice, setMatNotice] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  // Quiz builder state
  const [quizTitleBn, setQuizTitleBn] = useState('');
  const [quizTitleEn, setQuizTitleEn] = useState('');
  const [quizMode, setQuizMode] = useState<QuizMode>('timed_quiz');
  const [quizDifficulty, setQuizDifficulty] = useState<QuizDifficulty>('medium');
  const [quizDurationMin, setQuizDurationMin] = useState(10);
  const [qPromptBn, setQPromptBn] = useState('');
  const [qPromptEn, setQPromptEn] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplBn, setQExplBn] = useState('');
  const [quizNotice, setQuizNotice] = useState<string | null>(null);
  const [createdQuizzes, setCreatedQuizzes] = useState<
    Array<{ id: string; title: string; mode: QuizMode; difficulty: QuizDifficulty; questions: number }>
  >([]);

  const studentAttempts = loadQuizAttemptHistorySync();

  useEffect(() => {
    Promise.all([fetchPorashonaCatalog(), fetchTeacherProfiles()]).then(([cat, tRes]) => {
      setCatalog(cat);
      setMaterials(cat.materials);
      setTeachers(tRes.teachers);
    });
  }, []);

  const handlePublishMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitleEn.trim() && !matTitleBn.trim()) return;
    setPublishing(true);
    setMatNotice(null);

    const res = await publishLearningMaterial(
      {
        class_id: matClassId,
        subject_id: null,
        chapter_id: null,
        material_type: matType,
        title_bn: matTitleBn.trim() || matTitleEn.trim(),
        title_en: matTitleEn.trim() || matTitleBn.trim(),
        description_bn: matBodyBn.trim().slice(0, 140),
        description_en: matBodyEn.trim().slice(0, 140),
        body_bn: matBodyBn.trim() || matBodyEn.trim(),
        body_en: matBodyEn.trim() || matBodyBn.trim(),
        author_name: user?.email || (bn ? 'শিক্ষক (নমুনা)' : 'Teacher (Sample)'),
      },
      user?.id,
    );

    setPublishing(false);
    setMaterials((prev) => [res.material, ...prev]);
    setMatTitleBn('');
    setMatTitleEn('');
    setMatBodyBn('');
    setMatBodyEn('');

    if (res.error) {
      setMatNotice(res.error);
    } else if (res.persistedToSupabase) {
      setMatNotice(
        bn
          ? 'স্টাডি ম্যাটেরিয়াল Supabase-এ সফলভাবে প্রকাশিত হয়েছে।'
          : 'Learning material published to Supabase.',
      );
    } else {
      setMatNotice(
        bn
          ? 'নমুনা সেশনে ম্যাটেরিয়াল যোগ হয়েছে। স্থায়ী প্রকাশের জন্য শিক্ষক রোলসহ Supabase-এ সাইন ইন করুন।'
          : 'Material added in sample session. Sign in with Teacher/Admin role on Supabase for live persistence.',
      );
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTitleEn.trim() && !quizTitleBn.trim()) return;
    setQuizNotice(null);

    if (isSupabaseConfigured && supabase && user && hasLiveTeacherAccess) {
      const { data: quizRow, error: quizErr } = await supabase
        .from('quizzes')
        .insert({
          mode: quizMode,
          difficulty: quizDifficulty,
          title_bn: quizTitleBn.trim() || quizTitleEn.trim(),
          title_en: quizTitleEn.trim() || quizTitleBn.trim(),
          duration_seconds: quizMode === 'practice' ? 0 : quizDurationMin * 60,
          created_by: user.id,
          is_sample: false,
          is_published: true,
        })
        .select()
        .maybeSingle();

      if (quizErr || !quizRow) {
        setQuizNotice(quizErr?.message || 'Could not create quiz.');
        return;
      }

      if (qPromptEn.trim() || qPromptBn.trim()) {
        const opts = [qOptA || 'A', qOptB || 'B', qOptC || 'C', qOptD || 'D'];
        await supabase.from('questions').insert({
          quiz_id: quizRow.id,
          question_order: 1,
          difficulty: quizDifficulty,
          prompt_bn: qPromptBn.trim() || qPromptEn.trim(),
          prompt_en: qPromptEn.trim() || qPromptBn.trim(),
          options_bn: opts,
          options_en: opts,
          correct_option: qCorrect,
          explanation_bn: qExplBn.trim(),
          explanation_en: qExplBn.trim(),
          points: 1,
        });
      }

      setQuizNotice(
        bn
          ? 'নতুন কুইজ ও সুরক্ষিত উত্তরমালা Supabase ডাটাবেসে সংরক্ষিত হয়েছে।'
          : 'Quiz and protected answer key saved to Supabase.',
      );
    } else {
      setQuizNotice(
        bn
          ? 'নমুনা সেশনে কুইজ খসড়া তৈরি হয়েছে। স্থায়ী প্রকাশের জন্য Supabase-এ শিক্ষক রোল প্রয়োজন।'
          : 'Quiz drafted in preview mode. Connect Supabase with Teacher/Admin role to publish live.',
      );
    }

    setCreatedQuizzes((prev) => [
      {
        id: `draft-${Date.now()}`,
        title: bn ? quizTitleBn || quizTitleEn : quizTitleEn || quizTitleBn,
        mode: quizMode,
        difficulty: quizDifficulty,
        questions: qPromptEn || qPromptBn ? 1 : 0,
      },
      ...prev,
    ]);
    setQuizTitleBn('');
    setQuizTitleEn('');
    setQPromptBn('');
    setQPromptEn('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQExplBn('');
  };

  return (
    <PorashonaShell>
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold text-[#006A4E]">
            PORASHONA 360 · {bn ? 'রোল-ভিত্তিক শিক্ষক কর্মক্ষেত্র' : 'Role-Based Teacher Workspace'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {bn ? 'শিক্ষক পোর্টাল — পাঠ্যবস্তু, কুইজ ও শিক্ষার্থী মূল্যায়ন' : 'Teacher Portal — Materials, Quizzes & Class Performance'}
          </h1>

          {isSupabaseConfigured && !hasLiveTeacherAccess && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <p>
                  {bn
                    ? 'আপনার অ্যাকাউন্টে এখনো "teacher" বা "admin" রোল যুক্ত করা হয়নি। ডাটাবেসে নতুন নোট বা কুইজ সংরক্ষণ করতে অ্যাডমিনের মাধ্যমে রোল অনুমোদন নিন।'
                    : 'Your signed-in account does not currently hold the "teacher" or "admin" role. Role-based database permissions enforce educator writes in Supabase.'}
                </p>
              </div>
            </div>
          )}

          {/* Workspace tabs */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {[
              { key: 'materials' as const, label: bn ? 'ম্যাটেরিয়াল আপলোড' : 'Learning Materials', icon: FilePlus2 },
              { key: 'quizzes' as const, label: bn ? 'কুইজ তৈরি' : 'Quiz Builder', icon: ClipboardPlus },
              { key: 'performance' as const, label: bn ? 'শিক্ষার্থী পারফরম্যান্স' : 'Student Performance', icon: Users },
              { key: 'profile' as const, label: bn ? 'শিক্ষক প্রোফাইল ও শ্রেণি' : 'Teacher Profiles', icon: UserCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#061428] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#006A4E]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <SampleDataNotice source={catalog?.source === 'supabase' ? 'supabase' : 'sample'} />

        {/* TAB 1: LEARNING MATERIALS UPLOAD */}
        {tab === 'materials' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handlePublishMaterial}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'নতুন নোট বা স্টাডি ম্যাটেরিয়াল প্রকাশ করুন' : 'Publish New Study Material'}
              </h2>
              {matNotice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  {matNotice}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {bn ? 'শ্রেণি' : 'Class'}
                  </label>
                  <select
                    value={matClassId}
                    onChange={(e) => setMatClassId(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    {(catalog?.classes ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {bn ? c.name_bn : c.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {bn ? 'ম্যাটেরিয়ালের ধরন' : 'Material Type'}
                  </label>
                  <select
                    value={matType}
                    onChange={(e) => setMatType(e.target.value as StudyMaterialType)}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="note">{bn ? 'অধ্যায় নোট' : 'Chapter Note'}</option>
                    <option value="formula_sheet">{bn ? 'সূত্রাবলি' : 'Formula Sheet'}</option>
                    <option value="worksheet">{bn ? 'ওয়ার্কশিট' : 'Worksheet'}</option>
                    <option value="guide">{bn ? 'পরীক্ষা গাইড' : 'Exam Guide'}</option>
                  </select>
                </div>
              </div>

              <input
                type="text"
                required
                value={matTitleBn}
                onChange={(e) => setMatTitleBn(e.target.value)}
                placeholder={bn ? 'শিরোনাম (বাংলা)' : 'Title (Bengali)'}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
              <input
                type="text"
                value={matTitleEn}
                onChange={(e) => setMatTitleEn(e.target.value)}
                placeholder={bn ? 'শিরোনাম (ইংরেজি)' : 'Title (English)'}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
              <textarea
                rows={3}
                required
                value={matBodyBn}
                onChange={(e) => setMatBodyBn(e.target.value)}
                placeholder={bn ? 'নোটের মূল বিষয়বস্তু (বাংলা)...' : 'Study material content (Bengali)...'}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
              <textarea
                rows={3}
                value={matBodyEn}
                onChange={(e) => setMatBodyEn(e.target.value)}
                placeholder={bn ? 'নোটের মূল বিষয়বস্তু (ইংরেজি, ঐচ্ছিক)...' : 'Study material content (English, optional)...'}
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              />

              <button
                type="submit"
                disabled={publishing || (isSupabaseConfigured && !hasLiveTeacherAccess)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#00825F] disabled:opacity-50"
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'ম্যাটেরিয়াল প্রকাশ করুন' : 'Publish Material'}</span>
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'প্রকাশিত স্টাডি ম্যাটেরিয়াল' : 'Published Materials'} ({materials.length})
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {materials.map((m) => (
                  <div key={m.id} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="text-xs text-slate-500">
                      {m.material_type.replace('_', ' ')} · {m.author_name || 'Teacher'}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {bn ? m.title_bn : m.title_en}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {bn ? m.body_bn : m.body_en}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: QUIZ BUILDER */}
        {tab === 'quizzes' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateQuiz}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'নতুন কুইজ ও প্রশ্ন তৈরি করুন' : 'Create Assessment & Protected Question'}
              </h2>
              <p className="text-xs text-slate-500">
                {bn
                  ? 'সঠিক উত্তর (correct_option) এবং ব্যাখ্যা শিক্ষার্থীদের ব্রাউজার থেকে গোপন রেখে কেবল জমা দেওয়ার পর দেখানো হয়।'
                  : 'Correct options and explanations are stored in the protected questions table and unlocked only post-submission.'}
              </p>

              {quizNotice && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  {quizNotice}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={quizMode}
                  onChange={(e) => setQuizMode(e.target.value as QuizMode)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="practice">{bn ? 'অনুশীলন' : 'Practice'}</option>
                  <option value="timed_quiz">{bn ? 'সময়বদ্ধ কুইজ' : 'Timed Quiz'}</option>
                  <option value="mock_exam">{bn ? 'মডেল টেস্ট' : 'Mock Exam'}</option>
                </select>
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value as QuizDifficulty)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="easy">{bn ? 'সহজ' : 'Easy'}</option>
                  <option value="medium">{bn ? 'মধ্যম' : 'Medium'}</option>
                  <option value="hard">{bn ? 'চ্যালেঞ্জিং' : 'Hard'}</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={quizDurationMin}
                  onChange={(e) => setQuizDurationMin(Number(e.target.value))}
                  placeholder={bn ? 'সময় (মিনিট)' : 'Duration (min)'}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-3 font-mono-num text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={quizTitleBn}
                  onChange={(e) => setQuizTitleBn(e.target.value)}
                  placeholder={bn ? 'কুইজের শিরোনাম (বাংলা)' : 'Quiz Title (Bengali)'}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  value={quizTitleEn}
                  onChange={(e) => setQuizTitleEn(e.target.value)}
                  placeholder={bn ? 'কুইজের শিরোনাম (ইংরেজি)' : 'Quiz Title (English)'}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm"
                />
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <p className="text-xs font-bold text-slate-800">
                  {bn ? 'প্রশ্ন ১ (বহুনির্বাচনি)' : 'Question 1 (Multiple Choice)'}
                </p>
                <input
                  type="text"
                  value={qPromptBn}
                  onChange={(e) => setQPromptBn(e.target.value)}
                  placeholder={bn ? 'প্রশ্ন (বাংলা)' : 'Question stem (Bengali)'}
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <input
                  type="text"
                  value={qPromptEn}
                  onChange={(e) => setQPromptEn(e.target.value)}
                  placeholder={bn ? 'প্রশ্ন (ইংরেজি)' : 'Question stem (English)'}
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={qOptA}
                    onChange={(e) => setQOptA(e.target.value)}
                    placeholder="Option A"
                    className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={qOptB}
                    onChange={(e) => setQOptB(e.target.value)}
                    placeholder="Option B"
                    className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={qOptC}
                    onChange={(e) => setQOptC(e.target.value)}
                    placeholder="Option C"
                    className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={qOptD}
                    onChange={(e) => setQOptD(e.target.value)}
                    placeholder="Option D"
                    className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={qCorrect}
                    onChange={(e) => setQCorrect(Number(e.target.value))}
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold"
                  >
                    <option value={0}>{bn ? 'সঠিক উত্তর: A' : 'Correct Answer: Option A'}</option>
                    <option value={1}>{bn ? 'সঠিক উত্তর: B' : 'Correct Answer: Option B'}</option>
                    <option value={2}>{bn ? 'সঠিক উত্তর: C' : 'Correct Answer: Option C'}</option>
                    <option value={3}>{bn ? 'সঠিক উত্তর: D' : 'Correct Answer: Option D'}</option>
                  </select>
                  <input
                    type="text"
                    value={qExplBn}
                    onChange={(e) => setQExplBn(e.target.value)}
                    placeholder={bn ? 'উত্তরের ব্যাখ্যা...' : 'Post-submission explanation...'}
                    className="min-h-[38px] rounded-lg border border-slate-300 px-3 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSupabaseConfigured && !hasLiveTeacherAccess}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#061428] px-5 py-2 text-sm font-semibold text-white hover:bg-[#006A4E] disabled:opacity-50"
              >
                <ClipboardPlus className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'কুইজ সংরক্ষণ করুন' : 'Save Quiz'}</span>
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'সাম্প্রতিক তৈরি কুইজ' : 'Recently Authored Quizzes'}
              </h2>
              {createdQuizzes.length > 0 ? (
                <ul className="mt-4 divide-y divide-slate-100">
                  {createdQuizzes.map((cq) => (
                    <li key={cq.id} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-semibold text-slate-900">{cq.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {cq.mode.replace('_', ' ')} · {cq.difficulty} · {cq.questions} Q
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  {bn
                    ? 'বাম পাশের ফর্ম ব্যবহার করে নতুন কুইজ তৈরি করলে তা এখানে তালিকাভুক্ত হবে।'
                    : 'Quizzes you author using the builder on the left will appear here.'}
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: STUDENT PERFORMANCE OVERVIEW */}
        {tab === 'performance' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {bn ? 'শিক্ষার্থীদের ফলাফল ও শ্রেণি পারফরম্যান্স (নমুনা ও লাইভ)' : 'Student Assessment Performance Overview'}
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">{bn ? 'কুইজ / পরীক্ষা' : 'Assessment'}</th>
                    <th className="py-2.5 pr-4">{bn ? 'বিষয়' : 'Subject'}</th>
                    <th className="py-2.5 pr-4 text-right">{bn ? 'নম্বর' : 'Score'}</th>
                    <th className="py-2.5 text-right">{bn ? 'শতাংশ' : 'Percentage'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentAttempts.map((att) => (
                    <tr key={att.attempt_id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        {bn ? att.quiz_title_bn : att.quiz_title_en}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {bn ? att.subject_name_bn : att.subject_name_en}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-num text-xs text-slate-700">
                        {att.score}/{att.max_score}
                      </td>
                      <td
                        className={`py-3 text-right font-mono-num text-xs font-bold ${
                          att.passed ? 'text-[#006A4E]' : 'text-[#F42A41]'
                        }`}
                      >
                        {att.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: TEACHER PROFILES & ASSIGNED CLASSES */}
        {tab === 'profile' && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {teachers.map((t) => (
              <article key={t.user_id} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#006A4E]">
                    {t.verification_status === 'verified'
                      ? bn
                        ? 'যাচাইকৃত শিক্ষক'
                        : 'Verified Educator'
                      : bn
                      ? 'অনুমোদন অপেক্ষমাণ'
                      : 'Pending Review'}
                  </span>
                  <span>{t.district}</span>
                </div>
                <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                  {t.full_name}
                </h3>
                <p className="text-xs font-medium text-slate-600">
                  {t.institution_name} · {t.qualification}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {bn ? t.bio_bn : t.bio_en}
                </p>
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-[#006A4E]" aria-hidden="true" />
                  <span>
                    {t.assigned_subject_names.join(', ')} · {t.assigned_class_slugs.join(', ')}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PorashonaShell>
  );
}
