import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { PorashonaShell } from '../../components/PorashonaShell'; import { SampleDataNotice } from '../../components/SampleDataNotice';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  fetchPublicQuizzes,
  fetchSanitizedQuizSession,
  loadQuizAttemptHistorySync,
  submitQuizForGrading,
} from '../../lib/porashonaRepo';
import type {
  PublicQuizQuestion,
  QuizDifficulty,
  QuizMode,
  QuizSubmissionResult,
  QuizSummary,
} from '../../types/porashona';

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PorashonaAssessmentsPage() {
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();
  const bn = language === 'bn';

  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [quizSource, setQuizSource] = useState<'supabase' | 'server-sample'>('server-sample');
  const [modeFilter, setModeFilter] = useState<QuizMode | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<QuizDifficulty | 'all'>('all');
  const [gradeFilter, setGradeFilter] = useState<number | 'all'>(
    searchParams.get('grade') ? Number(searchParams.get('grade')) : 'all',
  );
  const [loadingList, setLoadingList] = useState(true);

  // Active quiz session state (answer keys NEVER stored in browser before submit)
  const [activeSession, setActiveSession] = useState<{
    summary: QuizSummary;
    questions: PublicQuizQuestion[];
  } | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizSubmissionResult | null>(null);
  const [history, setHistory] = useState<QuizSubmissionResult[]>(() =>
    loadQuizAttemptHistorySync(),
  );

  useEffect(() => {
    let mounted = true;
    setLoadingList(true);
    fetchPublicQuizzes({
      grade: gradeFilter === 'all' ? null : gradeFilter,
      mode: modeFilter,
      difficulty: difficultyFilter,
    }).then((res) => {
      if (!mounted) return;
      setQuizzes(res.quizzes);
      setQuizSource(res.source);
      setLoadingList(false);

      const requestedQuizId = searchParams.get('quiz');
      if (requestedQuizId && !activeSession && !result) {
        const match = res.quizzes.find((q) => q.id === requestedQuizId);
        if (match) {
          void handleStartQuiz(match.id, res.source);
        }
      }
    });

    return () => {
      mounted = false;
    };
  }, [gradeFilter, modeFilter, difficultyFilter]);

  const handleStartQuiz = async (
    quizId: string,
    overrideSource?: 'supabase' | 'server-sample',
  ) => {
    const data = await fetchSanitizedQuizSession(quizId, overrideSource ?? quizSource);
    if (!data) return;
    setActiveSession(data);
    setAnswers({});
    setResult(null);
    setElapsedSeconds(0);
    setTimeLeft(data.summary.duration_seconds);
  };

  const handleSubmit = async () => {
    if (!activeSession || submitting) return;
    setSubmitting(true);
    const graded = await submitQuizForGrading({
      quiz: activeSession.summary,
      answers,
      durationSeconds: elapsedSeconds,
      source: quizSource,
    });
    setSubmitting(false);
    if (graded) {
      setResult(graded);
      setHistory((prev) => [graded, ...prev.filter((h) => h.attempt_id !== graded.attempt_id)]);
    }
  };

  // Countdown timer for timed_quiz and mock_exam modes
  useEffect(() => {
    if (!activeSession || result) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (activeSession.summary.duration_seconds > 0) {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            void handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeSession, result]);

  // Subject-wise performance aggregation
  const subjectPerformance = useMemo(() => {
    const map = new Map<string, { label: string; attempts: number; avgPct: number }>();
    for (const item of history) {
      const key = item.subject_name_en;
      const label = bn ? item.subject_name_bn : item.subject_name_en;
      const prev = map.get(key);
      if (!prev) {
        map.set(key, { label, attempts: 1, avgPct: item.percentage });
      } else {
        const total = prev.avgPct * prev.attempts + item.percentage;
        const count = prev.attempts + 1;
        map.set(key, { label, attempts: count, avgPct: Math.round(total / count) });
      }
    }
    return Array.from(map.values());
  }, [history, bn]);

  const modeLabels: Record<QuizMode, string> = {
    practice: bn ? 'অনুশীলন' : 'Practice',
    timed_quiz: bn ? 'সময়বদ্ধ কুইজ' : 'Timed Quiz',
    mock_exam: bn ? 'মডেল টেস্ট' : 'Mock Exam',
  };

  const diffLabels: Record<QuizDifficulty, string> = {
    easy: bn ? 'সহজ' : 'Easy',
    medium: bn ? 'মধ্যম' : 'Medium',
    hard: bn ? 'চ্যালেঞ্জিং' : 'Hard',
  };

  return (
    <PorashonaShell> <SampleDataNotice source={quizSource === 'supabase' ? 'supabase' : 'sample'} />
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                PORASHONA 360 · {bn ? 'সুরক্ষিত কুইজ ও পরীক্ষা সিস্টেম' : 'Protected Assessment Engine'}
              </p>
              <h1 className="font-display text-balance mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {bn ? 'অনুশীলন, সময়বদ্ধ কুইজ ও মডেল টেস্ট' : 'Practice, Timed Quizzes & Mock Exams'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                {bn
                  ? 'উত্তরমালা ও ব্যাখ্যা জমা দেওয়ার আগে কখনোই ব্রাউজারে উন্মুক্ত করা হয় না—স্বয়ংক্রিয়ভাবে সার্ভারে নম্বর হিসাব হয়।'
                  : 'Answer keys and explanations remain locked on the server until you submit your attempt.'}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
              <ShieldCheck className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
              <span>{bn ? 'জমা-পূর্ব উত্তর সুরক্ষা সক্রিয়' : 'Pre-submission key lock active'}</span>
            </div>
          </div>

          {!activeSession && (
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              {/* Mode filter */}
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(['all', 'practice', 'timed_quiz', 'mock_exam'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModeFilter(m)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      modeFilter === m
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m === 'all' ? (bn ? 'সব ধরন' : 'All Modes') : modeLabels[m]}
                  </button>
                ))}
              </div>

              {/* Difficulty filter */}
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as QuizDifficulty | 'all')}
                aria-label={bn ? 'কঠিনতার স্তর' : 'Difficulty'}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
              >
                <option value="all">{bn ? 'সব কঠিনতা' : 'All Difficulties'}</option>
                <option value="easy">{diffLabels.easy}</option>
                <option value="medium">{diffLabels.medium}</option>
                <option value="hard">{diffLabels.hard}</option>
              </select>

              {/* Grade filter */}
              <select
                value={gradeFilter}
                onChange={(e) =>
                  setGradeFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                aria-label={bn ? 'শ্রেণি' : 'Class level'}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
              >
                <option value="all">{bn ? 'সব শ্রেণি (১ম–১০ম / এসএসসি)' : 'All Classes (1–10 · SSC)'}</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => (
                  <option key={g} value={g}>
                    {bn
                      ? g >= 9
                        ? `${g}ম শ্রেণি (এসএসসি)`
                        : `${g}ম শ্রেণি`
                      : g >= 9
                      ? `Class ${g} (SSC)`
                      : `Class ${g}`}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* ACTIVE QUIZ RUNNER OR GRADED RESULT */}
        {activeSession ? (
          <div className="space-y-6">
            {/* Session Top Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#061428] p-5 text-white">
              <div>
                <p className="text-xs text-[#67E8F9]">
                  {modeLabels[activeSession.summary.mode]} ·{' '}
                  {diffLabels[activeSession.summary.difficulty]} ·{' '}
                  {bn
                    ? `${activeSession.summary.grade_number}ম শ্রেণি`
                    : `Class ${activeSession.summary.grade_number}`}
                </p>
                <h2 className="font-display mt-1 text-xl font-bold">
                  {bn ? activeSession.summary.title_bn : activeSession.summary.title_en}
                </h2>
              </div>

              <div className="flex items-center gap-4">
                {!result && (
                  <div className="text-right">
                    <p className="text-[11px] text-slate-300">
                      {activeSession.summary.duration_seconds > 0
                        ? bn
                          ? 'অবশিষ্ট সময়'
                          : 'Time Remaining'
                        : bn
                        ? 'ব্যয়িত সময়'
                        : 'Elapsed Time'}
                    </p>
                    <p
                      className={`font-mono-num text-xl font-bold ${
                        activeSession.summary.duration_seconds > 0 && timeLeft <= 60
                          ? 'text-[#F42A41]'
                          : 'text-white'
                      }`}
                    >
                      {activeSession.summary.duration_seconds > 0
                        ? formatClock(timeLeft)
                        : formatClock(elapsedSeconds)}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setActiveSession(null);
                    setResult(null);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{bn ? 'তালিকায় ফিরুন' : 'Back to List'}</span>
                </button>
              </div>
            </div>

            {/* Post-Submission Score Summary */}
            {result && (
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-3">
                    {result.passed ? (
                      <CheckCircle2 className="h-8 w-8 text-[#006A4E]" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-8 w-8 text-[#F42A41]" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        {result.passed
                          ? bn
                            ? 'উত্তীর্ণ · পাস নম্বর অর্জিত হয়েছে'
                            : 'PASSED · Mastery Target Reached'
                          : bn
                          ? 'আরও অনুশীলন প্রয়োজন'
                          : 'REVIEW NEEDED · Keep Practicing'}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-slate-900">
                        <span className="font-mono-num">
                          {result.score} / {result.max_score}
                        </span>{' '}
                        <span className="font-mono-num text-[#006A4E]">
                          ({result.percentage}%)
                        </span>
                      </h3>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>
                      {bn ? 'সময় লেগেছে:' : 'Time Taken:'}{' '}
                      <span className="font-mono-num font-semibold text-slate-800">
                        {formatClock(result.duration_seconds)}
                      </span>
                    </p>
                    <p className="mt-1">
                      {bn ? 'উত্তরমালা ও ব্যাখ্যা এখন উন্মুক্ত হয়েছে।' : 'Answer keys & explanations are now unlocked below.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Questions List */}
            <div className="space-y-4">
              {activeSession.questions.map((q, idx) => {
                const selected = answers[q.id];
                const feedback = result?.detailed_feedback.find((f) => f.question_id === q.id);

                return (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono-num font-semibold text-[#006A4E]">
                        {bn ? `প্রশ্ন ০${idx + 1}` : `Question 0${idx + 1}`}
                      </span>
                      <span>
                        {diffLabels[q.difficulty]} · {q.points} {bn ? 'নম্বর' : 'pt'}
                      </span>
                    </div>

                    <p className="mt-2 text-base font-semibold text-slate-900">
                      {bn ? q.prompt_bn : q.prompt_en}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {(bn ? q.options_bn : q.options_en).map((opt, optIdx) => {
                        const isPicked = selected === optIdx;
                        const isCorrectAnswer = feedback && feedback.correct_option === optIdx;
                        const isWrongPick =
                          feedback && isPicked && feedback.correct_option !== optIdx;

                        let styleClass =
                          'border-slate-200 bg-white text-slate-800 hover:border-[#006A4E]';
                        if (!result && isPicked) {
                          styleClass = 'border-[#061428] bg-[#061428] text-white';
                        } else if (isCorrectAnswer) {
                          styleClass = 'border-[#006A4E] bg-emerald-50 text-emerald-950 font-semibold';
                        } else if (isWrongPick) {
                          styleClass = 'border-[#F42A41] bg-red-50 text-red-900';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={Boolean(result)}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${styleClass}`}
                          >
                            <span>
                              <span className="font-mono-num mr-2 font-semibold">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {opt}
                            </span>
                            {isCorrectAnswer && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E]">
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                {bn ? 'সঠিক' : 'Correct'}
                              </span>
                            )}
                            {isWrongPick && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F42A41]">
                                <XCircle className="h-4 w-4" aria-hidden="true" />
                                {bn ? 'ভুল' : 'Incorrect'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {feedback && (
                      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                        <p className="font-semibold text-slate-900">
                          {bn ? 'উত্তরের ব্যাখ্যা:' : 'Answer Explanation:'}
                        </p>
                        <p className="mt-1">
                          {bn ? feedback.explanation_bn : feedback.explanation_en}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!result && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Lock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>
                    {bn
                      ? `উত্তর দেওয়া হয়েছে: ${Object.keys(answers).length} / ${activeSession.questions.length} টি প্রশ্ন`
                      : `Answered: ${Object.keys(answers).length} / ${activeSession.questions.length} questions`}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? bn
                        ? 'নম্বর হিসাব হচ্ছে...'
                        : 'Grading on server...'
                      : bn
                      ? 'উত্তরপত্র জমা দিন'
                      : 'Submit & Reveal Explanations'}
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* CATALOG + ANALYTICS GRID */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Available Quizzes */}
            <div className="space-y-4 lg:col-span-8">
              {loadingList ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                  {bn ? 'কুইজ তালিকা লোড হচ্ছে...' : 'Loading assessments...'}
                </div>
              ) : quizzes.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                  {bn
                    ? 'এই ফিল্টারে কোনো কুইজ পাওয়া যায়নি। অন্য শ্রেণি বা ধরন নির্বাচন করুন।'
                    : 'No quizzes match your current filters. Try selecting All Classes or All Modes.'}
                </div>
              ) : (
                quizzes.map((q) => (
                  <article
                    key={q.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-[#006A4E]">{modeLabels[q.mode]}</span> ·{' '}
                        {bn ? `${q.grade_number}ম শ্রেণি` : `Class ${q.grade_number}`} ·{' '}
                        {bn ? q.subject_name_bn : q.subject_name_en} · {diffLabels[q.difficulty]}
                      </p>
                      <h2 className="font-display mt-1 text-lg font-bold text-slate-900">
                        {bn ? q.title_bn : q.title_en}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {bn ? q.description_bn : q.description_en}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono-num">
                        <span>
                          {q.question_count} {bn ? 'টি প্রশ্ন' : 'questions'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {q.duration_seconds > 0
                            ? `${Math.round(q.duration_seconds / 60)} ${bn ? 'মিনিট' : 'min'}`
                            : bn
                            ? 'সময়ের সীমা নেই'
                            : 'Self-paced'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {bn ? `পাস: ${q.pass_percentage}%` : `Pass: ${q.pass_percentage}%`}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleStartQuiz(q.id)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#061428] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#006A4E] whitespace-nowrap shrink-0"
                    >
                      <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                      <span>{bn ? 'শুরু করুন' : 'Start Assessment'}</span>
                    </button>
                  </article>
                ))
              )}
            </div>

            {/* Right Sidebar: Subject-Wise Performance & Result History */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {bn ? 'বিষয়ভিত্তিক দক্ষতা' : 'Subject-Wise Performance'}
                </h2>
                {subjectPerformance.length > 0 ? (
                  <div className="mt-4 space-y-3.5">
                    {subjectPerformance.map((sp) => (
                      <div key={sp.label}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{sp.label}</span>
                          <span className="font-mono-num font-bold text-[#006A4E]">
                            {sp.avgPct}% ({sp.attempts})
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#006A4E]"
                            style={{ width: `${Math.min(100, sp.avgPct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    {bn
                      ? 'প্রথম কুইজ সম্পন্ন করলে বিষয়ভিত্তিক বিশ্লেষণ এখানে দেখা যাবে।'
                      : 'Complete your first quiz to see subject-wise analytics here.'}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {bn ? 'সাম্প্রতিক ফলাফলের ইতিহাস' : 'Recent Result History'}
                </h2>
                <ul className="mt-3 divide-y divide-slate-100">
                  {history.slice(0, 6).map((h) => (
                    <li key={h.attempt_id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {bn ? h.quiz_title_bn : h.quiz_title_en}
                        </p>
                        <span
                          className={`font-mono-num text-xs font-bold shrink-0 ${
                            h.passed ? 'text-[#006A4E]' : 'text-[#F42A41]'
                          }`}
                        >
                          {h.percentage}%
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {bn ? h.subject_name_bn : h.subject_name_en} ·{' '}
                        <span className="font-mono-num">
                          {h.score}/{h.max_score}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}
      </div>
    </PorashonaShell>
  );
}
