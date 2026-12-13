import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { PorashonaShell } from '../../components/PorashonaShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { DetailDrawer } from '../../components/DetailDrawer';
import { InLessonAiHelper } from '../../components/porashona/InLessonAiHelper';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchPorashonaCatalog,
  loadCompletedLessonIds,
  loadLocalSavedStudyResources,
  toggleLessonCompleted,
  toggleSavedStudyResource,
  type PorashonaCatalogBundle,
} from '../../lib/porashonaRepo';
import type { LearningMaterial, SavedStudyResource } from '../../types/porashona';

export function PorashonaSubjectsPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const bn = language === 'bn';

  const initialGrade = Number(searchParams.get('grade') || 10);
  const initialSubject = searchParams.get('subject') || (searchParams.get('grade') ? '' : '');

  const [catalog, setCatalog] = useState<PorashonaCatalogBundle | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number>(
    Number.isFinite(initialGrade) && initialGrade >= 1 && initialGrade <= 10 ? initialGrade : 10,
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(initialSubject);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [savedResources, setSavedResources] = useState<SavedStudyResource[]>([]);
  const [practicePicks, setPracticePicks] = useState<Record<string, number>>({});
  const [activeMaterial, setActiveMaterial] = useState<LearningMaterial | null>(null);

  useEffect(() => {
    setCompletedIds(loadCompletedLessonIds());
    setSavedResources(loadLocalSavedStudyResources());

    let mounted = true;
    fetchPorashonaCatalog().then((cat) => {
      if (mounted) setCatalog(cat);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const activeClass = useMemo(
    () => catalog?.classes.find((c) => c.grade_number === selectedGrade) ?? catalog?.classes[0],
    [catalog, selectedGrade],
  );

  const classSubjects = useMemo(() => {
    if (!catalog || !activeClass) return [];
    return catalog.subjects.filter((s) => s.class_id === activeClass.id);
  }, [catalog, activeClass]);

  useEffect(() => {
    if (classSubjects.length > 0 && !classSubjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId((classSubjects.find((s) => catalog?.chapters.some((ch) => ch.subject_id === s.id)) ?? classSubjects[0]).id);
    }
  }, [classSubjects, selectedSubjectId]);

  const activeSubject = useMemo(
    () => classSubjects.find((s) => s.id === selectedSubjectId) ?? classSubjects[0],
    [classSubjects, selectedSubjectId],
  );

  const subjectChapters = useMemo(() => {
    if (!catalog || !activeSubject) return [];
    return catalog.chapters.filter((ch) => ch.subject_id === activeSubject.id);
  }, [catalog, activeSubject]);

  useEffect(() => {
    if (subjectChapters.length > 0 && !subjectChapters.some((c) => c.id === selectedChapterId)) {
      setSelectedChapterId(subjectChapters[0].id);
    }
  }, [subjectChapters, selectedChapterId]);

  const activeChapter = useMemo(
    () => subjectChapters.find((c) => c.id === selectedChapterId) ?? subjectChapters[0],
    [subjectChapters, selectedChapterId],
  );

  const chapterLessons = useMemo(() => {
    if (!catalog || !activeChapter) return [];
    return catalog.lessons.filter((l) => l.chapter_id === activeChapter.id);
  }, [catalog, activeChapter]);

  useEffect(() => {
    if (chapterLessons.length > 0 && !chapterLessons.some((l) => l.id === selectedLessonId)) {
      setSelectedLessonId(chapterLessons[0].id);
    } else if (chapterLessons.length === 0) {
      setSelectedLessonId('');
    }
  }, [chapterLessons, selectedLessonId]);

  const activeLesson = useMemo(
    () => chapterLessons.find((l) => l.id === selectedLessonId) ?? chapterLessons[0] ?? null,
    [chapterLessons, selectedLessonId],
  );

  // Class progress calculation
  const classLessonIds = useMemo(() => {
    if (!catalog || !activeClass) return [];
    const subIds = new Set(
      catalog.subjects.filter((s) => s.class_id === activeClass.id).map((s) => s.id),
    );
    const chapIds = new Set(
      catalog.chapters.filter((c) => subIds.has(c.subject_id)).map((c) => c.id),
    );
    return catalog.lessons.filter((l) => chapIds.has(l.chapter_id)).map((l) => l.id);
  }, [catalog, activeClass]);

  const classCompletedCount = useMemo(
    () => classLessonIds.filter((id) => completedIds.includes(id)).length,
    [classLessonIds, completedIds],
  );
  const classProgressPct =
    classLessonIds.length > 0
      ? Math.round((classCompletedCount / classLessonIds.length) * 100)
      : 0;

  const relatedMaterials = useMemo(() => {
    if (!catalog || !activeSubject) return [];
    const exact = catalog.materials.filter(
      (m) => m.subject_id === activeSubject.id || m.class_id === activeClass?.id,
    );
    return exact.length > 0 ? exact : catalog.materials.slice(0, 3);
  }, [catalog, activeSubject, activeClass]);

  const handleGradeChange = (grade: number) => {
    setSelectedGrade(grade);
    setSearchParams({ grade: String(grade) });
  };

  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    const next = await toggleLessonCompleted(activeLesson, user?.id, {
      class_id: activeClass?.id ?? null,
      subject_id: activeSubject?.id ?? null,
      chapter_id: activeChapter?.id ?? null,
    });
    setCompletedIds(next);
  };

  const isResourceSaved = (type: 'lesson' | 'material', id: string) =>
    savedResources.some((r) => r.resource_type === type && r.resource_id === id);

  const handleToggleSave = async (
    type: 'lesson' | 'material',
    id: string,
    titleBn: string,
    titleEn: string,
    subtitle: string,
  ) => {
    const next = await toggleSavedStudyResource(
      {
        resource_type: type,
        resource_id: id,
        title_bn: titleBn,
        title_en: titleEn,
        subtitle,
        url_path: `/modules/porashona-360/subjects?grade=${selectedGrade}&subject=${activeSubject?.id ?? ''}`,
      },
      user?.id,
    );
    setSavedResources(next);
  };

  const materialTypeLabel = (t: LearningMaterial['material_type']) => {
    const map: Record<LearningMaterial['material_type'], { bn: string; en: string }> = {
      note: { bn: 'রিভিশন নোট', en: 'Revision Note' },
      worksheet: { bn: 'অনুশীলন পত্র', en: 'Worksheet' },
      formula_sheet: { bn: 'সূত্রপত্র', en: 'Formula Sheet' },
      guide: { bn: 'প্রস্তুতি গাইড', en: 'Study Guide' },
      slides: { bn: 'স্লাইড', en: 'Slides' },
    };
    return bn ? map[t].bn : map[t].en;
  };

  return (
    <PorashonaShell>
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        {/* Header & Class Selector */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn
                  ? 'অধ্যায়ভিত্তিক পাঠশালা · ১ম–১০ম শ্রেণি (প্রাথমিক · জুনিয়র · এসএসসি)'
                  : 'Chapter-Based Learning · Class 1–10 (Primary · Junior · SSC)'}
              </p>
              <h1 className="font-display text-balance mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {bn ? 'বিষয়, অধ্যায়, অনুশীলন ও স্টাডি নোট' : 'Subjects, Chapters, Practice & Study Notes'}
              </h1>
            </div>

            {/* Class Completion Progress */}
            {activeClass && classLessonIds.length > 0 && (
              <div className="min-w-[200px] rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-slate-700">
                    {bn ? `${activeClass.name_bn} অগ্রগতি` : `${activeClass.name_en} Progress`}
                  </span>
                  <span className="font-mono-num font-bold text-[#006A4E]">
                    {classCompletedCount}/{classLessonIds.length} ({classProgressPct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#006A4E] transition-all"
                    style={{ width: `${classProgressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Class Tabs (Class 1–10) */}
          <div className="mt-5 flex flex-wrap gap-2">
            {(catalog?.classes ?? []).map((cls) => {
              const active = cls.grade_number === selectedGrade;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => handleGradeChange(cls.grade_number)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#061428] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {bn ? cls.name_bn : cls.name_en}
                </button>
              );
            })}
          </div>

          {/* Subject Segmented Selector */}
          {classSubjects.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <span className="text-xs font-medium text-slate-500">
                {bn ? 'বিষয়:' : 'Subject:'}
              </span>
              {classSubjects.map((subj) => {
                const active = subj.id === activeSubject?.id;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setSelectedSubjectId(subj.id)}
                    className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#006A4E] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-[#006A4E] hover:text-[#006A4E]'
                    }`}
                  >
                    {bn ? subj.name_bn : subj.name_en}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <SampleDataNotice source={catalog?.source === 'supabase' ? 'supabase' : 'sample'} />

        {/* Two-Zone Educational Layout: Left 65% Lesson Reader & Notes + Right 35% Outline & In-Lesson AI Helper */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Zone: Chapter Overview + Lesson Content + Inline Practice + Study Materials */}
          <div className="space-y-6 lg:col-span-8">
            {activeChapter ? (
              <article className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {activeClass ? (bn ? activeClass.name_bn : activeClass.name_en) : ''} ·{' '}
                    {activeSubject ? (bn ? activeSubject.name_bn : activeSubject.name_en) : ''} ·{' '}
                    {bn ? `অধ্যায় ${activeChapter.chapter_number}` : `Chapter ${activeChapter.chapter_number}`}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeChapter.estimated_minutes} {bn ? 'মিনিট' : 'min'}
                  </span>
                </div>

                <h2 className="font-display mt-2 text-2xl font-bold text-slate-900">
                  {bn ? activeChapter.title_bn : activeChapter.title_en}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {bn ? activeChapter.summary_bn : activeChapter.summary_en}
                </p>

                {activeLesson ? (
                  <div className="mt-6 border-t border-slate-100 pt-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#006A4E]">
                          {bn ? `পাঠ ${activeLesson.lesson_order}` : `Lesson ${activeLesson.lesson_order}`}
                        </p>
                        <h3 className="font-display mt-1 text-xl font-bold text-slate-900">
                          {bn ? activeLesson.title_bn : activeLesson.title_en}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleToggleSave(
                              'lesson',
                              activeLesson.id,
                              activeLesson.title_bn,
                              activeLesson.title_en,
                              `${activeClass?.name_en ?? ''} · ${activeSubject?.name_en ?? ''}`,
                            )
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#006A4E] hover:text-[#006A4E] whitespace-nowrap shrink-0"
                        >
                          {isResourceSaved('lesson', activeLesson.id) ? (
                            <>
                              <BookmarkCheck className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                              <span>{bn ? 'সংরক্ষিত' : 'Saved'}</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-4 w-4" aria-hidden="true" />
                              <span>{bn ? 'সংরক্ষণ করুন' : 'Save Lesson'}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleToggleComplete()}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            completedIds.includes(activeLesson.id)
                              ? 'bg-[#006A4E] text-white'
                              : 'border border-slate-300 bg-white text-slate-800 hover:border-[#006A4E]'
                          }`}
                        >
                          {completedIds.includes(activeLesson.id) ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              <span>{bn ? 'সম্পন্ন হয়েছে' : 'Completed'}</span>
                            </>
                          ) : (
                            <>
                              <Circle className="h-4 w-4" aria-hidden="true" />
                              <span>{bn ? 'সম্পন্ন চিহ্নিত করুন' : 'Mark Complete'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 max-w-[70ch] text-[15px] leading-[1.75] text-slate-800">
                      {bn ? activeLesson.content_bn : activeLesson.content_en}
                    </div>

                    {/* Key Takeaways */}
                    <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-bold text-[#061428]">
                        {bn ? 'মনে রাখার মূল বিষয়সমূহ' : 'Key Takeaways'}
                      </p>
                      <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                        {(bn ? activeLesson.key_points_bn : activeLesson.key_points_en).map(
                          (pt, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="font-mono-num text-xs font-bold text-[#006A4E]">
                                0{idx + 1}.
                              </span>
                              <span>{pt}</span>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>

                    {/* Inline Self-Check Practice Questions */}
                    {activeLesson.practice_questions && activeLesson.practice_questions.length > 0 && (
                      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <HelpCircle className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                            <h4 className="text-sm font-bold text-slate-900">
                              {bn ? 'পাঠ শেষে তাৎক্ষণিক অনুশীলন' : 'Quick Lesson Self-Check'}
                            </h4>
                          </div>
                          {activeLesson.practice_questions.some((q) => practicePicks[q.id] !== undefined) && (
                            <button
                              type="button"
                              onClick={() => {
                                setPracticePicks((prev) => {
                                  const next = { ...prev };
                                  for (const q of activeLesson.practice_questions ?? []) {
                                    delete next[q.id];
                                  }
                                  return next;
                                });
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#006A4E]"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              <span>{bn ? 'আবার চেষ্টা' : 'Reset'}</span>
                            </button>
                          )}
                        </div>

                        <div className="mt-4 space-y-4">
                          {activeLesson.practice_questions.map((pq) => {
                            const picked = practicePicks[pq.id];
                            const hasPicked = picked !== undefined;
                            return (
                              <div key={pq.id} className="space-y-3">
                                <p className="text-sm font-semibold text-slate-900">
                                  {bn ? pq.prompt_bn : pq.prompt_en}
                                </p>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {(bn ? pq.options_bn : pq.options_en).map((opt, idx) => {
                                    const isPicked = picked === idx;
                                    const isCorrect = idx === pq.correct_option;
                                    let cls =
                                      'border-slate-200 bg-slate-50 text-slate-800 hover:border-[#006A4E]';
                                    if (hasPicked && isCorrect) {
                                      cls = 'border-[#006A4E] bg-emerald-50 text-emerald-950 font-semibold';
                                    } else if (hasPicked && isPicked && !isCorrect) {
                                      cls = 'border-[#F42A41] bg-red-50 text-red-900';
                                    }
                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() =>
                                          setPracticePicks((prev) => ({ ...prev, [pq.id]: idx }))
                                        }
                                        className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-left text-xs transition-colors ${cls}`}
                                      >
                                        <span>
                                          <span className="font-mono-num mr-1.5 font-semibold">
                                            {String.fromCharCode(65 + idx)}.
                                          </span>
                                          {opt}
                                        </span>
                                        {hasPicked && isCorrect && (
                                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#006A4E]" />
                                        )}
                                        {hasPicked && isPicked && !isCorrect && (
                                          <XCircle className="h-4 w-4 shrink-0 text-[#F42A41]" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                                {hasPicked && (
                                  <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                                    <strong className="text-slate-900">
                                      {bn ? 'ব্যাখ্যা: ' : 'Explanation: '}
                                    </strong>
                                    {bn ? pq.explanation_bn : pq.explanation_en}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                      <p className="text-xs text-slate-500">
                        {bn
                          ? 'এই শ্রেণির সার্ভার-মূল্যায়িত কুইজ বা মডেল টেস্টে অংশ নিন।'
                          : 'Ready for a server-graded quiz or SSC mock test?'}
                      </p>
                      <Link
                        to={`/modules/porashona-360/assessments?grade=${selectedGrade}`}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#061428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D2547] whitespace-nowrap shrink-0"
                      >
                        <ClipboardCheck className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                        <span>{bn ? 'কুইজ ও মডেল টেস্ট দিন' : 'Take Graded Quiz'}</span>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                    {bn
                      ? 'এই অধ্যায়ের পাঠ লোড হচ্ছে। পাশের এআই সহায়ক থেকেও তাৎক্ষণিক ব্যাখ্যা নিতে পারবেন।'
                      : 'Lesson overview ready. You can also ask the In-Lesson AI Helper for interactive examples.'}
                  </div>
                )}
              </article>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                {bn ? 'কোনো অধ্যায় পাওয়া যায়নি।' : 'No chapters found for this selection.'}
              </div>
            )}

            {/* Notes & Study Materials Section */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#006A4E]">
                    {bn ? 'নোট, সূত্রপত্র ও অনুশীলন পত্র' : 'Notes, Formula Sheets & Guides'}
                  </p>
                  <h3 className="font-display mt-1 text-lg font-bold text-slate-900">
                    {bn ? 'সংযুক্ত স্টাডি ম্যাটেরিয়াল' : 'Related Study Notes & Guides'}
                  </h3>
                </div>
                <FileText className="h-5 w-5 text-slate-400" aria-hidden="true" />
              </div>

              {relatedMaterials.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {relatedMaterials.map((mat) => (
                    <div
                      key={mat.id}
                      onClick={() => setActiveMaterial(mat)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-[#006A4E]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-slate-500">
                            <span className="font-semibold text-[#006A4E]">
                              {materialTypeLabel(mat.material_type)}
                            </span>{' '}
                            · {mat.author_name || (bn ? 'শিক্ষক' : 'Educator')}
                          </p>
                          <h4 className="mt-1 text-sm font-bold text-slate-900">
                            {bn ? mat.title_bn : mat.title_en}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600">
                            {bn ? mat.description_bn : mat.description_en}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMaterial(mat);
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#006A4E] hover:border-[#006A4E] whitespace-nowrap shrink-0"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{bn ? 'পড়ুন' : 'Read'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleToggleSave(
                                'material',
                                mat.id,
                                mat.title_bn,
                                mat.title_en,
                                materialTypeLabel(mat.material_type),
                              );
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#006A4E] whitespace-nowrap shrink-0"
                          >
                            {isResourceSaved('material', mat.id) ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5 text-[#006A4E]" aria-hidden="true" />
                                <span>{bn ? 'সংরক্ষিত' : 'Saved'}</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{bn ? 'সংরক্ষণ' : 'Save'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">
                  {bn
                    ? 'এই বিষয়ের জন্য এখনো কোনো নোট যুক্ত করা হয়নি। শিক্ষক পোর্টাল থেকে নতুন নোট প্রকাশ করা যাবে।'
                    : 'No study notes attached to this subject yet. Teachers can publish new materials from the Teacher Portal.'}
                </p>
              )}
            </section>
          </div>

          {/* Right Zone: Chapter Outline + In-Lesson Quick AI Helper */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Chapter & Lesson List */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#061428]">
                <BookOpen className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                <h3 className="font-display">
                  {bn ? 'অধ্যায় তালিকা' : 'Chapter Outline'}
                </h3>
              </div>
              <ul className="mt-3 space-y-2">
                {subjectChapters.map((ch) => {
                  const active = ch.id === activeChapter?.id;
                  return (
                    <li key={ch.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedChapterId(ch.id)}
                        className={`w-full rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? 'border-[#006A4E] bg-[#006A4E]/5 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#006A4E]">
                          {bn ? `অধ্যায় ${ch.chapter_number}` : `Chapter ${ch.chapter_number}`} ·{' '}
                          {ch.estimated_minutes} {bn ? 'মি.' : 'min'}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold">
                          {bn ? ch.title_bn : ch.title_en}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Embedded In-Lesson Quick AI Helper */}
            <InLessonAiHelper
              classLabel={activeClass ? (bn ? activeClass.name_bn : activeClass.name_en) : `Class ${selectedGrade}`}
              subjectLabel={activeSubject ? (bn ? activeSubject.name_bn : activeSubject.name_en) : 'General'}
              chapterLabel={activeChapter ? (bn ? activeChapter.title_bn : activeChapter.title_en) : 'General'}
              lessonContent={
                activeLesson
                  ? bn
                    ? activeLesson.content_bn
                    : activeLesson.content_en
                  : activeChapter
                  ? bn
                    ? activeChapter.summary_bn
                    : activeChapter.summary_en
                  : ''
              }
            />
          </aside>
        </div>
      </div>

      {/* Study Material Reader DetailDrawer */}
      <DetailDrawer
        open={Boolean(activeMaterial)}
        onClose={() => setActiveMaterial(null)}
        kicker={
          activeMaterial
            ? `${materialTypeLabel(activeMaterial.material_type)} · ${activeMaterial.author_name || (bn ? 'শিক্ষক' : 'Educator')}`
            : ''
        }
        title={activeMaterial ? (bn ? activeMaterial.title_bn : activeMaterial.title_en) : ''}
        subtitle={
          activeMaterial ? (bn ? activeMaterial.description_bn : activeMaterial.description_en) : ''
        }
        footer={
          activeMaterial ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                {bn ? 'নমুনা শিক্ষামূলক নোট' : 'Sample Educational Resource'}
              </span>
              <button
                type="button"
                onClick={() =>
                  void handleToggleSave(
                    'material',
                    activeMaterial.id,
                    activeMaterial.title_bn,
                    activeMaterial.title_en,
                    materialTypeLabel(activeMaterial.material_type),
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#005740]"
              >
                {isResourceSaved('material', activeMaterial.id) ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{bn ? 'সংরক্ষিত হয়েছে' : 'Saved to Study Hub'}</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    <span>{bn ? 'আমার নোটে সংরক্ষণ করুন' : 'Save to Study Hub'}</span>
                  </>
                )}
              </button>
            </div>
          ) : undefined
        }
      >
        {activeMaterial && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                {bn ? activeMaterial.body_bn : activeMaterial.body_en}
              </p>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              {bn
                ? 'বিঃদ্রঃ এই স্টাডি নোটটি দ্রুত রিভিশনের জন্য শিক্ষামূলক নমুনা হিসেবে তৈরি করা হয়েছে; বোর্ড পরীক্ষার প্রস্তুতির জন্য মূল পাঠ্যবইয়ের সাথে মিলিয়ে পড়ুন।'
                : 'Note: This study material is an illustrative revision aid—always study alongside your official school textbooks.'}
            </p>
          </div>
        )}
      </DetailDrawer>
    </PorashonaShell>
  );
}
