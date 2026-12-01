import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Bot,
  Calculator,
  FileText,
  GraduationCap,
  HelpCircle,
  Languages,
  ListChecks,
  Loader2,
  RotateCcw,
  Save,
  Send,
} from 'lucide-react';
import { PorashonaShell } from '../../components/PorashonaShell';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchAiAssistantStatus,
  fetchAiConversations,
  requestAiTutorAssist,
  saveAiConversation,
  type AiStatusResponse,
} from '../../lib/porashonaRepo';
import type { AiChatMessage, AiConversationRecord, AiTutorMode } from '../../types/porashona';

const CLASS_OPTIONS = [
  { bn: '১ম শ্রেণি', en: 'Class 1' },
  { bn: '২য় শ্রেণি', en: 'Class 2' },
  { bn: '৩য় শ্রেণি', en: 'Class 3' },
  { bn: '৪র্থ শ্রেণি', en: 'Class 4' },
  { bn: '৫ম শ্রেণি', en: 'Class 5' },
  { bn: '৬ষ্ঠ শ্রেণি', en: 'Class 6' },
  { bn: '৭ম শ্রেণি', en: 'Class 7' },
  { bn: '৮ম শ্রেণি', en: 'Class 8' },
  { bn: '৯ম শ্রেণি (এসএসসি)', en: 'Class 9 (SSC)' },
  { bn: '১০ম শ্রেণি (এসএসসি)', en: 'Class 10 (SSC)' },
];

const SUBJECT_OPTIONS = [
  { bn: 'গণিত', en: 'Mathematics' },
  { bn: 'উচ্চতর গণিত (এসএসসি)', en: 'Higher Mathematics (SSC)' },
  { bn: 'বিজ্ঞান', en: 'Science' },
  { bn: 'পদার্থবিজ্ঞান (এসএসসি)', en: 'Physics (SSC)' },
  { bn: 'রসায়ন (এসএসসি)', en: 'Chemistry (SSC)' },
  { bn: 'জীববিজ্ঞান (এসএসসি)', en: 'Biology (SSC)' },
  { bn: 'বাংলা', en: 'Bangla' },
  { bn: 'ইংরেজি', en: 'English' },
  { bn: 'তথ্য ও যোগাযোগ প্রযুক্তি', en: 'ICT' },
  { bn: 'বাংলাদেশ ও বিশ্বপরিচয়', en: 'Bangladesh & Global Studies' },
];

export function PorashonaAiTutorPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const bn = language === 'bn';

  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [mode, setMode] = useState<AiTutorMode>('explain');
  const [classLabel, setClassLabel] = useState(
    searchParams.get('class') || (bn ? '৮ম শ্রেণি' : 'Class 8'),
  );
  const [subjectLabel, setSubjectLabel] = useState(
    searchParams.get('subject') || (bn ? 'গণিত' : 'Mathematics'),
  );
  const [chapterLabel, setChapterLabel] = useState(searchParams.get('chapter') || '');
  const [materialText, setMaterialText] = useState('');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [pastConversations, setPastConversations] = useState<AiConversationRecord[]>([]);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetchAiAssistantStatus().then((status) => {
      if (active) setAiStatus(status);
    });
    if (user?.id) {
      fetchAiConversations(user.id).then((list) => {
        if (active) setPastConversations(list);
      });
    }
    return () => {
      active = false;
    };
  }, [user?.id]);

  const modes: Array<{
    key: AiTutorMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    placeholder: string;
  }> = [
    {
      key: 'explain',
      label: bn ? 'বিষয় ব্যাখ্যা' : 'Explain Topic',
      icon: BookOpen,
      placeholder: bn
        ? 'যেমন: পিথাগোরাসের উপপাদ্য বাস্তব উদাহরণসহ সহজ করে বোঝাও'
        : 'e.g., Explain Pythagoras theorem with a real-life example',
    },
    {
      key: 'qa',
      label: bn ? 'প্রশ্নোত্তর' : 'Ask Question',
      icon: HelpCircle,
      placeholder: bn
        ? 'যেকোনো পাঠ্যবইয়ের প্রশ্ন এখানে লিখুন...'
        : 'Ask any school question here...',
    },
    {
      key: 'step_by_step',
      label: bn ? 'ধাপে ধাপে সমাধান' : 'Step-by-Step',
      icon: Calculator,
      placeholder: bn
        ? 'যেমন: 3x + 5 = 20 সমীকরণটি ধাপে ধাপে সমাধান করো'
        : 'e.g., Solve 3x + 5 = 20 step by step',
    },
    {
      key: 'bilingual',
      label: bn ? 'বাংলা ও ইংরেজি' : 'Bilingual BN/EN',
      icon: Languages,
      placeholder: bn
        ? 'যেমন: সালোকসংশ্লেষণ (Photosynthesis) বাংলা ও ইংরেজি দুই ভাষায় ব্যাখ্যা করো'
        : 'e.g., Explain Photosynthesis in both Bengali and English',
    },
    {
      key: 'generate_practice',
      label: bn ? 'প্রশ্ন তৈরি' : 'Practice MCQs',
      icon: ListChecks,
      placeholder: bn
        ? 'যেমন: ৮ম শ্রেণির মহাকর্ষ ও অভিকর্ষ অধ্যায়ের ওপর অনুশীলন প্রশ্ন তৈরি করো'
        : 'e.g., Generate Class 8 practice questions on Gravitation',
    },
    {
      key: 'summarize',
      label: bn ? 'নোট সারসংক্ষেপ' : 'Summarize Notes',
      icon: FileText,
      placeholder: bn
        ? 'নিচে নোট পেস্ট করে সংক্ষিপ্ত পয়েন্ট তৈরি করুন...'
        : 'Paste study notes below and request key revision points...',
    },
    {
      key: 'exam_prep',
      label: bn ? 'পরীক্ষার প্রস্তুতি' : 'Exam Prep',
      icon: GraduationCap,
      placeholder: bn
        ? 'যেমন: ৫ম শ্রেণির বিজ্ঞান পরীক্ষার জন্য ৭ দিনের রিভিশন পরিকল্পনা তৈরি করো'
        : 'e.g., Build a 7-day revision checklist for Class 5 Science',
    },
  ];

  const activeModeObj = modes.find((m) => m.key === mode) ?? modes[0];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPrompt = prompt.trim();
    if ((!trimmedPrompt && !materialText.trim()) || loading) return;

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content:
        trimmedPrompt ||
        (bn ? 'সংযুক্ত স্টাডি ম্যাটেরিয়ালের সারসংক্ষেপ তৈরি করো।' : 'Summarize the attached study material.'),
      mode,
      timestamp: new Date().toISOString(),
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setPrompt('');
    setErrorMsg(null);
    setSavedNotice(null);
    setLoading(true);

    const res = await requestAiTutorAssist({
      prompt: userMsg.content,
      mode,
      language,
      classLabel,
      subjectLabel,
      chapterLabel,
      materialText: mode === 'summarize' || materialText.trim() ? materialText.trim() : undefined,
      history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
    });

    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    const assistantMsg: AiChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: res.reply ?? '',
      mode,
      timestamp: new Date().toISOString(),
      practiceQuestions: res.practiceQuestions,
    };

    setMessages((prev) => [...prev, assistantMsg]);
  };

  const handleSaveSession = async () => {
    if (messages.length === 0) return;
    const firstUser = messages.find((m) => m.role === 'user')?.content ?? 'Study Session';
    const result = await saveAiConversation(user?.id, {
      class_label: classLabel,
      subject_label: subjectLabel,
      chapter_label: chapterLabel,
      mode,
      title: firstUser.slice(0, 80),
      messages,
    });
    if (result.savedToSupabase) {
      setSavedNotice(
        bn
          ? 'কথোপকথনটি আপনার Supabase অ্যাকাউন্টে সংরক্ষিত হয়েছে।'
          : 'Conversation saved to your Supabase account.',
      );
      if (user?.id) {
        const refreshed = await fetchAiConversations(user.id);
        setPastConversations(refreshed);
      }
    } else {
      setSavedNotice(
        bn
          ? 'স্থায়ীভাবে সংরক্ষণ করতে Supabase কনফিগার করে সাইন ইন করুন।'
          : 'Sign in with Supabase configured to persist conversations across devices.',
      );
    }
  };

  const quickPrompts = bn
    ? [
        'সালোকসংশ্লেষণ প্রক্রিয়া বাংলা ও ইংরেজিতে সহজ করে বুঝিয়ে দাও',
        '3x + 5 = 20 সমীকরণটি ধাপে ধাপে সমাধান করো',
        'এসএসসি পদার্থবিজ্ঞান: ওহমের সূত্র (V = IR) উদাহরণসহ ব্যাখ্যা করো',
        '১০ম শ্রেণি ত্রিকোণমিতি: sin²θ + cos²θ = 1 অভেদ কীভাবে প্রমাণ করবো?',
      ]
    : [
        'Explain photosynthesis simply in both Bengali and English',
        'Solve 3x + 5 = 20 step by step with explanation',
        'SSC Physics: Explain Ohm’s Law (V = IR) with a circuit example',
        'Class 10 SSC Math: Show how to apply sin²θ + cos²θ = 1 in board questions',
      ];

  return (
    <PorashonaShell>
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                PORASHONA 360 · {bn ? 'সার্ভার-সুরক্ষিত এআই শিক্ষা সহায়ক' : 'Server-Secured AI Learning Assistant'}
              </p>
              <h1 className="font-display text-balance mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {bn ? 'এআই লার্নিং অ্যাসিস্ট্যান্ট (বাংলা ও ইংরেজি)' : 'AI Learning Assistant (Bengali & English)'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                {bn
                  ? 'কঠিন অধ্যায় সহজ ব্যাখ্যা, ধাপে ধাপে গণিত সমাধান, নোট সারসংক্ষেপ, অনুশীলন প্রশ্ন তৈরি এবং পরীক্ষার প্রস্তুতি।'
                  : 'Explain difficult topics, solve problems step by step, summarize study materials, generate practice MCQs, and plan exam prep.'}
              </p>
            </div>

            <div className="text-right text-xs text-slate-500">
              <p className="font-semibold text-slate-800">
                {aiStatus === null
                  ? bn
                    ? 'স্ট্যাটাস যাচাই হচ্ছে...'
                    : 'Checking server AI...'
                  : aiStatus.configured
                  ? bn
                    ? 'সার্ভার এআই সক্রিয়'
                    : 'Server AI Ready'
                  : bn
                  ? 'সার্ভার এআই সেটআপ প্রয়োজন'
                  : 'Server AI Setup Needed'}
              </p>
              <p className="mt-0.5">
                {bn ? 'ব্রাউজারে কোনো এপিআই কী রাখা হয় না' : 'API key stays strictly on server'}
              </p>
            </div>
          </div>

          {aiStatus && !aiStatus.configured && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    {bn
                      ? 'সার্ভারে GEMINI_API_KEY পাওয়া যায়নি'
                      : 'Server GEMINI_API_KEY Is Not Configured'}
                  </p>
                  <p className="mt-1 text-amber-900">
                    {bn
                      ? 'এই এআই টিউটর কখনোই ভুয়া বা আগে থেকে লেখা উত্তরকে লাইভ এআই হিসেবে দেখায় না। লাইভ উত্তর পেতে সার্ভার এনভায়রনমেন্ট (Settings > Secrets) এ GEMINI_API_KEY যুক্ত করুন।'
                      : 'This assistant never simulates fake AI answers when unconfigured. Configure GEMINI_API_KEY in your server environment secrets to activate live Gemini tutoring.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Context Selectors */}
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {bn ? 'শ্রেণি' : 'Class Level'}
              </label>
              <select
                value={classLabel}
                onChange={(e) => setClassLabel(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              >
                {CLASS_OPTIONS.map((c) => {
                  const val = bn ? c.bn : c.en;
                  return (
                    <option key={c.en} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {bn ? 'বিষয়' : 'Subject'}
              </label>
              <select
                value={subjectLabel}
                onChange={(e) => setSubjectLabel(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              >
                {SUBJECT_OPTIONS.map((s) => {
                  const val = bn ? s.bn : s.en;
                  return (
                    <option key={s.en} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {bn ? 'অধ্যায় বা টপিক (ঐচ্ছিক)' : 'Chapter / Topic (Optional)'}
              </label>
              <input
                type="text"
                value={chapterLabel}
                onChange={(e) => setChapterLabel(e.target.value)}
                placeholder={bn ? 'যেমন: পিথাগোরাসের উপপাদ্য' : 'e.g., Water Cycle or Ratios'}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#006A4E] focus:outline-none"
              />
            </div>
          </div>

          {/* 7 Study Mode Buttons */}
          <div className="mt-4 flex flex-wrap gap-2">
            {modes.map((m) => {
              const Icon = m.icon;
              const active = m.key === mode;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMode(m.key)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#061428] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#006A4E] hover:text-[#006A4E]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chat & Response Canvas */}
          <div className="flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-8">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Bot className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                <span>
                  {activeModeObj.label} · {classLabel} · {subjectLabel}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {messages.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleSaveSession()}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#006A4E] whitespace-nowrap shrink-0"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{bn ? 'সংরক্ষণ' : 'Save'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMessages([]);
                        setErrorMsg(null);
                        setSavedNotice(null);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{bn ? 'নতুন চ্যাট' : 'Reset'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {savedNotice && (
              <div className="border-b border-emerald-100 bg-emerald-50 px-5 py-2.5 text-xs font-medium text-emerald-900">
                {savedNotice}
              </div>
            )}

            {/* Messages Area */}
            <div className="min-h-[360px] flex-1 space-y-4 p-5">
              {messages.length === 0 ? (
                <div className="py-6">
                  <p className="text-sm font-semibold text-slate-900">
                    {bn
                      ? 'শুরু করার জন্য একটি প্রশ্ন লিখুন অথবা নিচের নমুনা প্রশ্ন বাছাই করুন:'
                      : 'Ask any study question below or try a quick prompt:'}
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {quickPrompts.map((qp, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setPrompt(qp)}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-left text-xs leading-relaxed text-slate-700 transition-colors hover:border-[#006A4E] hover:bg-white"
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl border p-4 ${
                      msg.role === 'user'
                        ? 'ml-auto max-w-[85%] border-[#061428] bg-[#061428] text-white'
                        : 'mr-auto max-w-[95%] border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <p
                      className={`text-[11px] font-semibold ${
                        msg.role === 'user' ? 'text-[#67E8F9]' : 'text-[#006A4E]'
                      }`}
                    >
                      {msg.role === 'user'
                        ? bn
                          ? 'শিক্ষার্থী'
                          : 'Student'
                        : bn
                        ? 'পড়াশোনা ৩৬০ এআই টিউটর · এআই-উৎপাদিত শিক্ষা সহায়তা (পাঠ্যবইয়ের সাথে যাচাই করুন)'
                        : 'PORASHONA 360 AI Tutor · AI-generated study guidance (verify with textbook)'}
                    </p>
                    <div className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed">
                      {msg.content}
                    </div>

                    {msg.practiceQuestions && msg.practiceQuestions.length > 0 && (
                      <div className="mt-4 space-y-3 border-t border-slate-200 pt-3">
                        {msg.practiceQuestions.map((pq, idx) => {
                          const revealId = `${msg.id}-${idx}`;
                          const isShown = Boolean(revealedKeys[revealId]);
                          return (
                            <div
                              key={revealId}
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
                                  setRevealedKeys((prev) => ({
                                    ...prev,
                                    [revealId]: !prev[revealId],
                                  }))
                                }
                                className="mt-2.5 font-semibold text-[#006A4E] hover:underline"
                              >
                                {isShown
                                  ? bn
                                    ? 'ইঙ্গিত ও ব্যাখ্যা লুকান'
                                    : 'Hide hint & explanation'
                                  : bn
                                  ? 'ইঙ্গিত ও উত্তর ব্যাখ্যা দেখুন'
                                  : 'Reveal hint & explanation'}
                              </button>
                              {isShown && (
                                <div className="mt-2 space-y-1 rounded bg-slate-50 p-2.5 text-slate-700">
                                  <p>
                                    <strong>{bn ? 'ইঙ্গিত:' : 'Hint:'}</strong>{' '}
                                    {bn ? pq.hint_bn : pq.hint_en}
                                  </p>
                                  <p>
                                    <strong>{bn ? 'ব্যাখ্যা:' : 'Explanation:'}</strong>{' '}
                                    {bn ? pq.answer_explanation_bn : pq.answer_explanation_en}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin text-[#006A4E]" aria-hidden="true" />
                  <span>{bn ? 'এআই টিউটর উত্তর তৈরি করছে...' : 'AI Tutor is generating a response...'}</span>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900">
                  <p className="font-semibold">{bn ? 'ত্রুটি' : 'Notice'}</p>
                  <p className="mt-1 leading-relaxed">{errorMsg}</p>
                </div>
              )}
            </div>

            {/* Composer */}
            <form onSubmit={handleSend} className="space-y-3 border-t border-slate-200 p-4">
              {mode === 'summarize' && (
                <textarea
                  rows={3}
                  value={materialText}
                  onChange={(e) => setMaterialText(e.target.value)}
                  placeholder={
                    bn
                      ? 'সারসংক্ষেপের জন্য আপনার পাঠ্যবই বা নোটের অংশ এখানে পেস্ট করুন...'
                      : 'Paste textbook notes or study material here to summarize...'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#006A4E] focus:bg-white focus:outline-none"
                />
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={activeModeObj.placeholder}
                  className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#006A4E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || (!prompt.trim() && !materialText.trim())}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#00825F] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{bn ? 'পাঠান' : 'Ask'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Sidebar: Study Guidance & Saved History */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'এআই টিউটরের ৭টি সুবিধা' : '7 Ways This AI Tutor Helps'}
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                <li>· {bn ? 'জটিল বিষয় বাস্তব উদাহরণসহ সহজ ব্যাখ্যা' : 'Plain-language breakdowns of tricky concepts'}</li>
                <li>· {bn ? 'গণিত ও বিজ্ঞানের ধাপে ধাপে সমাধান' : 'Step-by-step math & science walkthroughs'}</li>
                <li>· {bn ? 'বাংলা ও ইংরেজি দুই ভাষায় পরিভাষা শিক্ষা' : 'Side-by-side Bengali & English explanations'}</li>
                <li>· {bn ? 'অধ্যায়ভিত্তিক বহুনির্বাচনি অনুশীলন প্রশ্ন তৈরি' : 'Custom MCQ generation with hints'}</li>
                <li>· {bn ? 'বড় নোট থেকে পরীক্ষার উপযোগী সারসংক্ষেপ' : 'Fast revision summaries from pasted notes'}</li>
              </ul>
              <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                {bn
                  ? 'বিঃদ্রঃ এআই উত্তর শিক্ষামূলক সহায়তার জন্য; গুরুত্বপূর্ণ পরীক্ষার আগে পাঠ্যবই ও শিক্ষকের সাথে মিলিয়ে নিন।'
                  : 'Note: AI responses are study aids—always cross-check exam answers with your textbook and teacher.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'সংরক্ষিত সেশন' : 'Saved Study Sessions'}
              </h2>
              {pastConversations.length > 0 ? (
                <ul className="mt-3 divide-y divide-slate-100">
                  {pastConversations.map((conv) => (
                    <li key={conv.id} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setMessages(conv.messages)}
                        className="w-full text-left hover:text-[#006A4E]"
                      >
                        <p className="truncate text-xs font-semibold text-slate-900">{conv.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {conv.class_label} · {conv.subject_label}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
                  {bn
                    ? 'Supabase অ্যাকাউন্টে সাইন ইন করে কথোপকথন সংরক্ষণ করলে এখানে দেখা যাবে।'
                    : 'Sign in with Supabase configured and save a conversation to revisit it here.'}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </PorashonaShell>
  );
}
