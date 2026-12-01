import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, Bot, Loader2, Send } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  fetchAiAssistantStatus,
  requestAiTutorAssist,
  type AiStatusResponse,
} from '../../lib/porashonaRepo';
import type { AiTutorMode, GeneratedPracticeQuestion } from '../../types/porashona';

interface InLessonAiHelperProps {
  classLabel: string;
  subjectLabel: string;
  chapterLabel: string;
  lessonContent: string;
}

export function InLessonAiHelper({
  classLabel,
  subjectLabel,
  chapterLabel,
  lessonContent,
}: InLessonAiHelperProps) {
  const { language } = useLanguage();
  const bn = language === 'bn';

  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [practiceQuestions, setPracticeQuestions] = useState<GeneratedPracticeQuestion[]>([]);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAiAssistantStatus().then((s) => {
      if (active) setAiStatus(s);
    });
    return () => {
      active = false;
    };
  }, []);

  // Reset helper output when switching lessons
  useEffect(() => {
    setReply(null);
    setPracticeQuestions([]);
    setRevealedHints({});
    setErrorMsg(null);
    setErrorCode(null);
  }, [chapterLabel, lessonContent]);

  const runHelper = async (mode: AiTutorMode, promptText: string) => {
    setLoading(true);
    setErrorMsg(null);
    setErrorCode(null);
    setPracticeQuestions([]);
    setRevealedHints({});

    const res = await requestAiTutorAssist({
      prompt: promptText,
      mode,
      language,
      classLabel,
      subjectLabel,
      chapterLabel,
      materialText: lessonContent,
    });

    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
      setErrorCode(res.code ?? 'AI_ERROR');
      return;
    }

    setReply(res.reply ?? '');
    if (res.practiceQuestions && res.practiceQuestions.length > 0) {
      setPracticeQuestions(res.practiceQuestions);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    const text = question.trim();
    setQuestion('');
    void runHelper('qa', text);
  };

  const quickActions: Array<{ mode: AiTutorMode; label: string; prompt: string }> = [
    {
      mode: 'explain',
      label: bn ? 'সহজ ব্যাখ্যা' : 'Explain simply',
      prompt: bn
        ? `এই পাঠটি (${chapterLabel}) সহজ উদাহরণসহ ব্যাখ্যা করো।`
        : `Explain this lesson (${chapterLabel}) simply with everyday examples.`,
    },
    {
      mode: 'step_by_step',
      label: bn ? 'ধাপে ধাপে সমাধান' : 'Step-by-step',
      prompt: bn
        ? `এই পাঠের মূল নিয়ম বা অঙ্কটি ধাপে ধাপে সমাধান করে দেখাও।`
        : `Walk through a worked example from this lesson step by step.`,
    },
    {
      mode: 'summarize',
      label: bn ? 'সারসংক্ষেপ' : 'Summarize',
      prompt: bn
        ? 'এই পাঠের মূল পয়েন্ট ও পরীক্ষার জন্য জরুরি তথ্য সংক্ষেপে লেখো।'
        : 'Summarize the key concepts and exam tips from this lesson.',
    },
    {
      mode: 'generate_practice',
      label: bn ? '৩টি অনুশীলন প্রশ্ন' : '3 Practice MCQs',
      prompt: bn
        ? `${chapterLabel} অধ্যায়ের ওপর ৩টি বহুনির্বাচনি অনুশীলন প্রশ্ন তৈরি করো।`
        : `Create 3 multiple-choice practice questions for ${chapterLabel}.`,
    },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-[#061428]">
            <Bot className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
            <h3 className="font-display">
              {bn ? 'পাঠ সহায়ক এআই টিউটর' : 'In-Lesson AI Helper'}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {classLabel} · {subjectLabel}
          </p>
        </div>

        <Link
          to={`/modules/porashona-360/ai-tutor?class=${encodeURIComponent(classLabel)}&subject=${encodeURIComponent(subjectLabel)}&chapter=${encodeURIComponent(chapterLabel)}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] hover:underline whitespace-nowrap shrink-0"
        >
          <span>{bn ? 'পূর্ণ টিউটর' : 'Full Tutor'}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {aiStatus && !aiStatus.configured && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {bn ? 'সার্ভার এআই কনফিগারেশন প্রয়োজন' : 'Server AI Setup Required'}
              </p>
              <p className="mt-0.5 text-amber-800">
                {bn
                  ? 'সার্ভারে GEMINI_API_KEY যুক্ত হলে এই সহায়ক তাৎক্ষণিক লাইভ উত্তর দেবে।'
                  : 'Attach GEMINI_API_KEY on the server environment to enable live AI tutoring responses.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick contextual actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {quickActions.map((act) => (
          <button
            key={act.mode}
            type="button"
            disabled={loading}
            onClick={() => void runHelper(act.mode, act.prompt)}
            className="min-h-[34px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#006A4E] hover:bg-white hover:text-[#006A4E] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {act.label}
          </button>
        ))}
      </div>

      {/* Custom question input */}
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            bn ? 'এই পাঠ নিয়ে যেকোনো প্রশ্ন লিখুন...' : 'Ask anything about this lesson...'
          }
          className="min-h-[42px] flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#006A4E] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          aria-label={bn ? 'প্রশ্ন পাঠান' : 'Send question'}
          className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#006A4E] px-3.5 text-white transition-colors hover:bg-[#00825F] disabled:opacity-50 shrink-0"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </form>

      {/* Output area */}
      {loading && (
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#006A4E]" aria-hidden="true" />
          <span>{bn ? 'উত্তর প্রস্তুত করা হচ্ছে...' : 'Preparing explanation...'}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          <p className="font-semibold">
            {errorCode === 'AI_NOT_CONFIGURED'
              ? bn
                ? 'এআই কনফিগার করা হয়নি'
                : 'AI Not Configured'
              : bn
              ? 'অনুরোধ সম্পন্ন হয়নি'
              : 'Request Failed'}
          </p>
          <p className="mt-1 leading-relaxed">{errorMsg}</p>
        </div>
      )}

      {reply && !loading && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
          {reply}
        </div>
      )}

      {practiceQuestions.length > 0 && !loading && (
        <div className="mt-4 space-y-3">
          {practiceQuestions.map((pq, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-800"
            >
              <p className="font-semibold text-slate-900">
                {idx + 1}. {bn ? pq.prompt_bn : pq.prompt_en}
              </p>
              <ul className="mt-2 space-y-1 text-slate-700">
                {(bn ? pq.options_bn : pq.options_en).map((opt, oIdx) => (
                  <li key={oIdx}>
                    {String.fromCharCode(65 + oIdx)}. {opt}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() =>
                  setRevealedHints((prev) => ({ ...prev, [idx]: !prev[idx] }))
                }
                className="mt-2.5 text-xs font-semibold text-[#006A4E] hover:underline"
              >
                {revealedHints[idx]
                  ? bn
                    ? 'উত্তর ও ব্যাখ্যা লুকান'
                    : 'Hide explanation'
                  : bn
                  ? 'ইঙ্গিত ও ব্যাখ্যা দেখুন'
                  : 'Show hint & explanation'}
              </button>
              {revealedHints[idx] && (
                <p className="mt-2 rounded bg-slate-50 p-2 text-slate-700">
                  {bn ? pq.answer_explanation_bn : pq.answer_explanation_en}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
