import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Settings2,
  UserCheck,
  Users,
} from 'lucide-react';
import { PorashonaShell } from '../../components/PorashonaShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchAiAssistantStatus,
  fetchPorashonaCatalog,
  fetchPublicQuizzes,
  fetchStudentProfile,
  loadCompletedLessonIds,
  loadQuizAttemptHistorySync,
  type AiStatusResponse,
  type PorashonaCatalogBundle,
} from '../../lib/porashonaRepo';
import type { QuizSummary, StudentProfileRecord } from '../../types/porashona';

export function PorashonaHomePage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const bn = language === 'bn';

  const [catalog, setCatalog] = useState<PorashonaCatalogBundle | null>(null);
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentProfileRecord | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number>(8);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [heroImgBroken, setHeroImgBroken] = useState(false);

  const attemptHistory = useMemo(() => loadQuizAttemptHistorySync(), []);

  useEffect(() => {
    let mounted = true;
    setCompletedLessons(loadCompletedLessonIds());

    Promise.all([
      fetchPorashonaCatalog(),
      fetchPublicQuizzes(),
      fetchStudentProfile(user?.id),
      fetchAiAssistantStatus(),
    ]).then(([cat, quizRes, stud, ai]) => {
      if (!mounted) return;
      setCatalog(cat);
      setQuizzes(quizRes.quizzes);
      setStudentProfile(stud);
      if (stud?.grade_number) {
        setSelectedGrade(stud.grade_number);
      }
      setAiStatus(ai);
    });

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const activeClass = useMemo(
    () => catalog?.classes.find((c) => c.grade_number === selectedGrade) ?? catalog?.classes[0],
    [catalog, selectedGrade],
  );

  const activeSubjects = useMemo(() => {
    if (!catalog || !activeClass) return [];
    return catalog.subjects.filter((s) => s.class_id === activeClass.id);
  }, [catalog, activeClass]);

  const totalLessons = catalog?.lessons.length ?? 0;
  const completedCount = completedLessons.length;
  const completionPct =
    totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

  const avgScore = useMemo(() => {
    if (attemptHistory.length === 0) return 0;
    const sum = attemptHistory.reduce((acc, a) => acc + a.percentage, 0);
    return Math.round(sum / attemptHistory.length);
  }, [attemptHistory]);

  return (
    <PorashonaShell>
      {/* Deep Navy Editorial Education Hero */}
      <section className="bg-[#061428] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-semibold text-[#67E8F9]">
                BANGLAVERSE · {bn ? 'এআই ডিজিটাল শিক্ষা প্ল্যাটফর্ম' : 'AI Digital Education Platform'}
              </p>
              <h1 className="font-display text-balance mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {bn
                  ? 'পড়াশোনা ৩৬০ — বাংলাদেশের শিক্ষার্থীদের স্মার্ট শিক্ষাসঙ্গী'
                  : 'PORASHONA 360 — AI-Supported Learning for Bangladesh'}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {bn
                  ? '১ম থেকে ১০ম শ্রেণি (এসএসসি) পর্যন্ত অধ্যায়ভিত্তিক পাঠ, বাংলা ও ইংরেজি এআই টিউটর, সময়বদ্ধ কুইজ ও মডেল টেস্ট এবং শিক্ষার্থী-শিক্ষক-অভিভাবক সমন্বিত অগ্রগতি ট্র্যাকিং।'
                  : 'Chapter-based Class 1–10 (SSC) study lessons, bilingual Bengali & English AI tutoring, leak-proof timed quizzes and mock exams, and unified Student, Teacher, and Parent tracking.'}
              </p>

              {/* Direct Class 1–10 Selector */}
              <div className="mt-6">
                <p className="text-xs font-semibold text-slate-300">
                  {bn ? 'আপনার শ্রেণি নির্বাচন করুন (১ম – ১০ম শ্রেণি / এসএসসি নমুনা পাঠ্যসূচি):' : 'Select your class (Class 1–10 · Primary, Junior & SSC):'}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(catalog?.classes ?? []).map((cls) => {
                    const active = cls.grade_number === selectedGrade;
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => setSelectedGrade(cls.grade_number)}
                        className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#006A4E] text-white'
                            : 'border border-white/20 bg-white/5 text-slate-200 hover:bg-white/15'
                        }`}
                      >
                        {bn ? cls.name_bn : cls.name_en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/modules/porashona-360/subjects?grade=${selectedGrade}`)
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{bn ? 'অধ্যায়ভিত্তিক পড়া শুরু করুন' : 'Start Chapter Study'}</span>
                </button>

                <Link
                  to="/modules/porashona-360/ai-tutor"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15 whitespace-nowrap shrink-0"
                >
                  <Bot className="h-4 w-4 text-[#67E8F9]" aria-hidden="true" />
                  <span>{bn ? 'এআই টিউটর খুলুন' : 'Open AI Learning Assistant'}</span>
                </Link>
              </div>
            </div>

            {/* Right Visual Anchor */}
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-white/15 bg-[#0B1F3A]">
                {!heroImgBroken ? (
                  <img
                    src="/src/assets/images/module_porashona_360_1795992199780.jpg"
                    alt={
                      bn
                        ? 'পড়াশোনা ৩৬০ ডিজিটাল শিক্ষা পরিবেশ'
                        : 'Porashona 360 digital learning environment'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <GraduationCap className="h-12 w-12 text-[#67E8F9]" aria-hidden="true" />
                    <p className="font-display mt-3 text-lg font-bold text-white">PORASHONA 360</p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061428]/90 via-[#061428]/45 to-transparent p-5">
                  <p className="text-xs font-medium text-slate-200">
                    {aiStatus?.configured
                      ? bn
                        ? 'সার্ভার-সুরক্ষিত এআই টিউটর সক্রিয় · বাংলা ও ইংরেজি সহায়তা'
                        : 'Server-secured AI Tutor ready · Bilingual BN & EN support'
                      : bn
                      ? 'সার্ভার এআই টিউটর কনফিগারেশন অপেক্ষমাণ · সম্পূর্ণ কুইজ ও পাঠ সক্রিয়'
                      : 'AI Tutor awaiting server key · Full lessons & server-graded quizzes active'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width Student Snapshot Strip Below Hero Split */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'নির্বাচিত শ্রেণি' : 'Selected Level'}
              </p>
              <p className="font-display mt-1 text-lg font-bold text-white">
                {activeClass ? (bn ? activeClass.name_bn : activeClass.name_en) : 'Class 8'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'সম্পন্ন পাঠ' : 'Lessons Completed'}
              </p>
              <p className="font-mono-num mt-1 text-lg font-bold text-white">
                {completedCount} / {totalLessons || 38}{' '}
                <span className="text-xs font-normal text-[#67E8F9]">({completionPct}%)</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'গড় কুইজ নম্বর' : 'Average Quiz Score'}
              </p>
              <p className="font-mono-num mt-1 text-lg font-bold text-white">{avgScore}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">
                {bn ? 'শিক্ষার্থী কোড' : 'Student Code'}
              </p>
              <p className="font-mono-num mt-1 text-lg font-bold text-[#67E8F9]">
                {studentProfile?.student_code ?? 'P360-DEMO801'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6">
        {/* Honest Curriculum & Sample Data Disclaimer */}
        <SampleDataNotice
          source={catalog?.source === 'supabase' ? 'supabase' : 'sample'}
          customMessage={
            bn
              ? 'পাঠ্যসূচি ঘোষণা: ১ম থেকে ১০ম শ্রেণি (এসএসসি)-এর এই পাঠ, নোট ও প্রশ্নাবলি শিক্ষামূলক নমুনা হিসেবে প্রস্তুত করা হয়েছে। যাচাইকৃত সরকারি অনুমোদন ছাড়া এটিকে আনুষ্ঠানিক এনসিটিবি পাঠ্যক্রম হিসেবে দাবি করা হচ্ছে না।'
              : 'Curriculum Notice: These Class 1–10 (SSC) lessons, notes, and assessments are clearly labeled sample study materials. Official NCTB curriculum alignment is not claimed unless formally verified.'
          }
        />

        {/* Selected Class Subjects */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                {bn ? 'অধ্যায়ভিত্তিক পাঠ্যবিষয়' : 'Class & Subject Explorer'}
              </p>
              <h2 className="font-display text-balance mt-1 text-2xl font-bold text-slate-900">
                {activeClass
                  ? bn
                    ? `${activeClass.name_bn}-এর বিষয়সমূহ`
                    : `Subjects for ${activeClass.name_en}`
                  : bn
                  ? 'বিষয়সমূহ'
                  : 'Subjects'}
              </h2>
            </div>
            <Link
              to={`/modules/porashona-360/subjects?grade=${selectedGrade}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{bn ? 'সব অধ্যায় ও নোট দেখুন' : 'View all chapters & notes'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {activeSubjects.map((subj) => {
              const chapCount =
                catalog?.chapters.filter((ch) => ch.subject_id === subj.id).length ?? 0;
              return (
                <Link
                  key={subj.id}
                  to={`/modules/porashona-360/subjects?grade=${selectedGrade}&subject=${subj.id}`}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono-num font-semibold text-[#006A4E]">{subj.code}</span>
                      <span>
                        {chapCount} {bn ? 'টি অধ্যায়' : chapCount === 1 ? 'chapter' : 'chapters'} ·{' '}
                        {bn ? 'নমুনা' : 'Sample'}
                      </span>
                    </div>
                    <h3 className="font-display mt-2.5 text-lg font-bold text-slate-900 group-hover:text-[#006A4E]">
                      {bn ? subj.name_bn : subj.name_en}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {bn ? subj.description_bn : subj.description_en}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-semibold text-[#006A4E]">
                    <span>{bn ? 'অধ্যায় ও পাঠ খুলুন' : 'Open chapters & lessons'}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Two-Column Feature Highlights: Practice & Assessments + Study Resources */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Quizzes & Mock Exams */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#006A4E]">
                  {bn ? 'অনুশীলন ও মূল্যায়ন' : 'Practice & Assessment'}
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-slate-900">
                  {bn ? 'কুইজ, সময়বদ্ধ পরীক্ষা ও মডেল টেস্ট' : 'Quizzes, Timed Tests & Mock Exams'}
                </h2>
              </div>
              <Link
                to="/modules/porashona-360/assessments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] hover:underline whitespace-nowrap shrink-0"
              >
                <span>{bn ? 'সব পরীক্ষা' : 'All Assessments'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {bn
                ? 'সার্ভার-ভিত্তিক স্বয়ংক্রিয় মূল্যায়ন — জমা দেওয়ার আগে উত্তরমালা কখনোই ব্রাউজারে পাঠানো হয় না।'
                : 'Server-graded assessments — answer keys and explanations unlock strictly after submission.'}
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              {quizzes.slice(0, 4).map((q) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500">
                      {bn ? `${q.grade_number}ম শ্রেণি` : `Class ${q.grade_number}`} ·{' '}
                      {bn ? q.subject_name_bn : q.subject_name_en} ·{' '}
                      <span className="capitalize">{q.mode.replace('_', ' ')}</span> ·{' '}
                      <span className="capitalize">{q.difficulty}</span>
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {bn ? q.title_bn : q.title_en}
                    </p>
                  </div>
                  <Link
                    to={`/modules/porashona-360/assessments?quiz=${q.id}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-[#061428] transition-colors hover:border-[#006A4E] hover:text-[#006A4E] whitespace-nowrap shrink-0"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{bn ? 'শুরু করুন' : 'Start'}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Materials & Study Notes */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#006A4E]">
                  {bn ? 'নোট ও স্টাডি ম্যাটেরিয়াল' : 'Learning Resources'}
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-slate-900">
                  {bn ? 'রিভিশন নোট ও সূত্রাবলি' : 'Study Notes & Formula Sheets'}
                </h2>
              </div>
              <FileText className="h-5 w-5 text-slate-400" aria-hidden="true" />
            </div>

            <div className="mt-5 divide-y divide-slate-100">
              {(catalog?.materials ?? []).slice(0, 4).map((mat) => (
                <div key={mat.id} className="py-3.5 first:pt-0 last:pb-0">
                  <p className="text-xs text-slate-500">
                    {mat.material_type.replace('_', ' ')} · {mat.author_name || (bn ? 'শিক্ষক' : 'Teacher')}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {bn ? mat.title_bn : mat.title_en}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {bn ? mat.description_bn : mat.description_en}
                  </p>
                </div>
              ))}
            </div>

            <Link
              to="/modules/porashona-360/subjects"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] hover:underline"
            >
              <span>{bn ? 'সব স্টাডি ম্যাটেরিয়াল পড়ুন' : 'Browse all study resources'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Role-Based Education Portals */}
        <section>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#006A4E]">
              {bn ? 'সমন্বিত শিক্ষা পোর্টাল' : 'Role-Based Education Workspaces'}
            </p>
            <h2 className="font-display text-balance mt-1 text-2xl font-bold text-slate-900">
              {bn
                ? 'শিক্ষার্থী, শিক্ষক, অভিভাবক ও অ্যাডমিনের জন্য পৃথক কর্মক্ষেত্র'
                : 'Dedicated Portals for Students, Teachers, Parents & Admins'}
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                to: '/modules/porashona-360/student',
                icon: GraduationCap,
                title: bn ? 'শিক্ষার্থী ড্যাশবোর্ড' : 'Student Hub',
                desc: bn
                  ? 'প্রোফাইল, শ্রেণি নির্বাচন, অগ্রগতি ও সংরক্ষিত রিসোর্স।'
                  : 'Profile setup, class level, progress tracking & saved notes.',
              },
              {
                to: '/modules/porashona-360/teacher',
                icon: UserCheck,
                title: bn ? 'শিক্ষক পোর্টাল' : 'Teacher Portal',
                desc: bn
                  ? 'নোট আপলোড, কুইজ তৈরি ও শ্রেণির পারফরম্যান্স দেখুন।'
                  : 'Publish materials, build quizzes & review class performance.',
              },
              {
                to: '/modules/porashona-360/parent',
                icon: Users,
                title: bn ? 'অভিভাবক পোর্টাল' : 'Parent Portal',
                desc: bn
                  ? 'শুধুমাত্র সংযুক্ত শিক্ষার্থীর ফলাফল, অগ্রগতি ও উপস্থিতি।'
                  : 'Explicitly linked child progress, exam scores & attendance.',
              },
              {
                to: '/modules/porashona-360/admin',
                icon: Settings2,
                title: bn ? 'অ্যাডমিন সিএমএস' : 'Education Admin CMS',
                desc: bn
                  ? 'শ্রেণি, বিষয়, অধ্যায়, পাঠ, প্রশ্ন ও শিক্ষক-শিক্ষার্থী ব্যবস্থাপনা।'
                  : 'Manage classes, subjects, chapters, lessons, questions & users.',
              },
            ].map((portal) => {
              const Icon = portal.icon;
              return (
                <Link
                  key={portal.to}
                  to={portal.to}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#006A4E]"
                >
                  <div>
                    <Icon className="h-5 w-5 text-[#006A4E]" aria-hidden="true" />
                    <h3 className="font-display mt-3 text-base font-bold text-slate-900 group-hover:text-[#006A4E]">
                      {portal.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{portal.desc}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E]">
                    <span>{bn ? 'প্রবেশ করুন' : 'Open portal'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Quick Verification Strip */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#006A4E]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {bn
                    ? 'আপনার মূল BANGLAVERSE ড্যাশবোর্ডের সাথে সংযুক্ত'
                    : 'Integrated with Your BANGLAVERSE Account Dashboard'}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {bn
                    ? 'সংরক্ষিত রিসোর্স, প্রোফাইল ও বিজ্ঞপ্তি যেকোনো সময় মূল ড্যাশবোর্ড থেকেও দেখতে পারবেন।'
                    : 'Access your education portals, profile settings, and notifications anytime from your main Dashboard.'}
                </p>
              </div>
            </div>
            <Link
              to="/dashboard"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <span>{bn ? 'ড্যাশবোর্ড দেখুন' : 'Go to Dashboard'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </PorashonaShell>
  );
}
