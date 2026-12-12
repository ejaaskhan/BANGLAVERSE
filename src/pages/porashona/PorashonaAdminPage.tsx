import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  Plus,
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
  fetchPublicQuizzes,
  fetchStudentProfile,
  fetchTeacherProfiles,
  type PorashonaCatalogBundle,
} from '../../lib/porashonaRepo';
import type {
  EducationLevelGroup,
  QuizSummary,
  StudentProfileRecord,
  TeacherProfileRecord,
} from '../../types/porashona';

type AdminCmsTab =
  | 'classes'
  | 'subjects'
  | 'chapters'
  | 'lessons'
  | 'questions'
  | 'teachers'
  | 'students'
  | 'materials';

export function PorashonaAdminPage() {
  const { language } = useLanguage();
  const { roles } = useAuth();
  const bn = language === 'bn';

  const isAdminAuthorized = !isSupabaseConfigured || roles.includes('admin') || roles.includes('super_admin');

  const [activeTab, setActiveTab] = useState<AdminCmsTab>('classes');
  const [catalog, setCatalog] = useState<PorashonaCatalogBundle | null>(null);
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfileRecord[]>([]);
  const [students, setStudents] = useState<StudentProfileRecord[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Quick Add Class form (supports expanding beyond Class 1-8 to SSC/HSC/Admission)
  const [newGradeNum, setNewGradeNum] = useState(9);
  const [newClassBn, setNewClassBn] = useState('');
  const [newClassEn, setNewClassEn] = useState('');
  const [newLevelGroup, setNewLevelGroup] = useState<EducationLevelGroup>('secondary');

  // Quick Add Subject form
  const [subjClassId, setSubjClassId] = useState('class-8');
  const [subjCode, setSubjCode] = useState('');
  const [subjNameBn, setSubjNameBn] = useState('');
  const [subjNameEn, setSubjNameEn] = useState('');

  useEffect(() => {
    Promise.all([
      fetchPorashonaCatalog(),
      fetchPublicQuizzes(),
      fetchTeacherProfiles(),
      fetchStudentProfile(),
    ]).then(([cat, qRes, tRes, sampleStud]) => {
      setCatalog(cat);
      setQuizzes(qRes.quizzes);
      setTeachers(tRes.teachers);
      setStudents([sampleStud]);
    });
  }, []);

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassEn.trim() || !catalog) return;
    setActionNotice(null);

    const slug = `class-${newGradeNum}-${Date.now().toString(36).slice(-3)}`;
    if (isSupabaseConfigured && supabase && isAdminAuthorized) {
      const { error } = await supabase.from('classes').insert({
        slug,
        level_group: newLevelGroup,
        grade_number: newGradeNum,
        name_bn: newClassBn.trim() || newClassEn.trim(),
        name_en: newClassEn.trim(),
        is_sample: false,
        is_published: true,
        sort_order: newGradeNum,
      });
      if (error) {
        setActionNotice(error.message);
        return;
      }
      setActionNotice(
        bn ? 'নতুন শ্রেণি Supabase-এ যুক্ত হয়েছে।' : 'New class added to Supabase.',
      );
    } else {
      setActionNotice(
        bn
          ? 'নমুনা সেশনে নতুন শ্রেণি যোগ হয়েছে (লাইভ সংরক্ষণের জন্য Admin রোলে Supabase সংযুক্ত করুন)।'
          : 'Class added in sample session (connect Supabase with Admin role for persistent CMS edits).',
      );
    }

    setCatalog({
      ...catalog,
      classes: [
        ...catalog.classes,
        {
          id: slug,
          slug,
          level_group: newLevelGroup,
          grade_number: newGradeNum,
          name_bn: newClassBn.trim() || newClassEn.trim(),
          name_en: newClassEn.trim(),
          description_bn: '',
          description_en: '',
          is_sample: !isSupabaseConfigured,
          is_published: true,
          sort_order: newGradeNum,
        },
      ],
    });
    setNewClassBn('');
    setNewClassEn('');
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjNameEn.trim() || !catalog) return;
    setActionNotice(null);

    const newId = `subj-${Date.now()}`;
    setCatalog({
      ...catalog,
      subjects: [
        ...catalog.subjects,
        {
          id: newId,
          class_id: subjClassId,
          slug: subjNameEn.trim().toLowerCase().replace(/\s+/g, '-'),
          code: subjCode.trim() || 'SUB-NEW',
          name_bn: subjNameBn.trim() || subjNameEn.trim(),
          name_en: subjNameEn.trim(),
          description_bn: '',
          description_en: '',
          accent_key: 'green',
          is_sample: !isSupabaseConfigured,
          is_published: true,
          sort_order: catalog.subjects.length + 1,
        },
      ],
    });
    setSubjCode('');
    setSubjNameBn('');
    setSubjNameEn('');
    setActionNotice(
      bn ? 'নতুন বিষয় তালিকায় যুক্ত হয়েছে।' : 'Subject added to the catalog.',
    );
  };

  const handleToggleTeacherStatus = async (teacherId: string) => {
    setTeachers((prev) =>
      prev.map((t) =>
        t.user_id === teacherId
          ? {
              ...t,
              verification_status:
                t.verification_status === 'verified' ? 'suspended' : 'verified',
            }
          : t,
      ),
    );
    if (isSupabaseConfigured && supabase && isAdminAuthorized) {
      const target = teachers.find((t) => t.user_id === teacherId);
      const nextStatus = target?.verification_status === 'verified' ? 'suspended' : 'verified';
      await supabase
        .from('teacher_profiles')
        .update({ verification_status: nextStatus })
        .eq('user_id', teacherId);
    }
  };

  const tabs: Array<{
    key: AdminCmsTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'classes', label: bn ? 'শ্রেণি' : 'Classes', count: catalog?.classes.length ?? 0, icon: Layers },
    { key: 'subjects', label: bn ? 'বিষয়' : 'Subjects', count: catalog?.subjects.length ?? 0, icon: BookOpen },
    { key: 'chapters', label: bn ? 'অধ্যায়' : 'Chapters', count: catalog?.chapters.length ?? 0, icon: BookOpen },
    { key: 'lessons', label: bn ? 'পাঠ' : 'Lessons', count: catalog?.lessons.length ?? 0, icon: FileText },
    { key: 'questions', label: bn ? 'প্রশ্ন ও কুইজ' : 'Quizzes & Questions', count: quizzes.length, icon: HelpCircle },
    { key: 'teachers', label: bn ? 'শিক্ষক' : 'Teachers', count: teachers.length, icon: UserCheck },
    { key: 'students', label: bn ? 'শিক্ষার্থী' : 'Students', count: students.length, icon: GraduationCap },
    { key: 'materials', label: bn ? 'ম্যাটেরিয়াল' : 'Materials', count: catalog?.materials.length ?? 0, icon: Users },
  ];

  return (
    <PorashonaShell>
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-xs font-semibold text-[#006A4E]">
            PORASHONA 360 · {bn ? 'শিক্ষা কনটেন্ট ম্যানেজমেন্ট সিস্টেম' : 'Education Content Management System'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {bn ? 'অ্যাডমিন সিএমএস — শ্রেণি, বিষয়, অধ্যায়, প্রশ্ন ও ব্যবহারকারী' : 'Admin CMS — Classes, Subjects, Chapters, Questions & Users'}
          </h1>

          {isSupabaseConfigured && !isAdminAuthorized && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-900">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                <p>
                  {bn
                    ? 'লাইভ ডাটাবেস পরিবর্তনের জন্য আপনার অ্যাকাউন্টে "admin" রোল প্রয়োজন। PostgreSQL RLS অ-অ্যাডমিন পরিবর্তন স্বয়ংক্রিয়ভাবে ব্লক করে।'
                    : 'Live database edits require the "admin" role in public.user_roles. PostgreSQL Row Level Security blocks unauthorized writes.'}
                </p>
              </div>
            </div>
          )}

          {/* 8 CMS Entity Tabs */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#061428] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#006A4E]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.label}</span>
                  <span className="font-mono-num opacity-75">({t.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <SampleDataNotice source={catalog?.source === 'supabase' ? 'supabase' : 'sample'} />

        {actionNotice && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
            {actionNotice}
          </div>
        )}

        {/* CLASSES CMS */}
        {activeTab === 'classes' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleAddClass}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'নতুন শ্রেণি যোগ করুন (যেমন ৯ম–১২শ)' : 'Add Class Level (e.g., SSC / HSC)'}
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={1}
                  max={13}
                  value={newGradeNum}
                  onChange={(e) => setNewGradeNum(Number(e.target.value))}
                  className="min-h-[40px] rounded-lg border border-slate-300 px-3 font-mono-num text-sm"
                />
                <select
                  value={newLevelGroup}
                  onChange={(e) => setNewLevelGroup(e.target.value as EducationLevelGroup)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs"
                >
                  <option value="primary">Primary (1–5)</option>
                  <option value="junior">Junior (6–8)</option>
                  <option value="secondary">Secondary / SSC (9–10)</option>
                  <option value="higher_secondary">Higher Secondary / HSC (11–12)</option>
                  <option value="admission">University Admission</option>
                </select>
              </div>
              <input
                type="text"
                value={newClassBn}
                onChange={(e) => setNewClassBn(e.target.value)}
                placeholder={bn ? 'বাংলা নাম (যেমন: ৯ম শ্রেণি)' : 'Bengali Name (e.g. ৯ম শ্রেণি)'}
                className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
              <input
                type="text"
                required
                value={newClassEn}
                onChange={(e) => setNewClassEn(e.target.value)}
                placeholder={bn ? 'ইংরেজি নাম (যেমন: Class 9 — SSC)' : 'English Name (e.g. Class 9 — SSC)'}
                className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
              <button
                type="submit"
                disabled={isSupabaseConfigured && !isAdminAuthorized}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00825F] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'শ্রেণি যুক্ত করুন' : 'Add Class'}</span>
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'কনফিগারকৃত শ্রেণিসমূহ' : 'Configured Classes'}
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {(catalog?.classes ?? []).map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900">
                        {bn ? c.name_bn : c.name_en}
                      </span>{' '}
                      <span className="text-xs text-slate-500">· {c.level_group}</span>
                    </div>
                    <span className="font-mono-num text-xs text-slate-500">
                      Grade {c.grade_number} · {c.is_sample ? 'Sample' : 'Live'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUBJECTS CMS */}
        {activeTab === 'subjects' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleAddSubject}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'নতুন বিষয় যোগ করুন' : 'Add Subject'}
              </h2>
              <select
                value={subjClassId}
                onChange={(e) => setSubjClassId(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                {(catalog?.classes ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {bn ? c.name_bn : c.name_en}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={subjCode}
                onChange={(e) => setSubjCode(e.target.value)}
                placeholder="Subject Code (e.g. PHY-901)"
                className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 font-mono-num text-sm"
              />
              <input
                type="text"
                value={subjNameBn}
                onChange={(e) => setSubjNameBn(e.target.value)}
                placeholder={bn ? 'বিষয়ের নাম (বাংলা)' : 'Subject Name (Bengali)'}
                className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
              <input
                type="text"
                required
                value={subjNameEn}
                onChange={(e) => setSubjNameEn(e.target.value)}
                placeholder={bn ? 'বিষয়ের নাম (ইংরেজি)' : 'Subject Name (English)'}
                className="min-h-[40px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
              <button
                type="submit"
                disabled={isSupabaseConfigured && !isAdminAuthorized}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00825F] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{bn ? 'বিষয় যুক্ত করুন' : 'Add Subject'}</span>
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'সকল বিষয়' : 'All Subjects'}
              </h2>
              <div className="mt-4 divide-y divide-slate-100 text-sm">
                {(catalog?.subjects ?? []).map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-2.5">
                    <span className="font-semibold text-slate-900">
                      {bn ? s.name_bn : s.name_en}
                    </span>
                    <span className="font-mono-num text-xs text-slate-500">
                      {s.code} · {s.class_id}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CHAPTERS CMS */}
        {activeTab === 'chapters' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              {bn ? 'অধ্যায় তালিকা' : 'Chapters Directory'}
            </h2>
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {(catalog?.chapters ?? []).map((ch) => (
                <div key={ch.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {bn ? ch.title_bn : ch.title_en}
                    </p>
                    <p className="text-xs text-slate-500">
                      {bn ? ch.summary_bn : ch.summary_en}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs text-slate-500">
                    Ch. {ch.chapter_number} · {ch.estimated_minutes}m
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LESSONS CMS */}
        {activeTab === 'lessons' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              {bn ? 'পাঠসমূহ' : 'Lessons Catalog'}
            </h2>
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {(catalog?.lessons ?? []).map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{bn ? l.title_bn : l.title_en}</p>
                    <p className="text-xs text-slate-500">
                      {l.chapter_id} · {l.duration_minutes} min
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#006A4E]">
                    {l.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUESTIONS & QUIZZES CMS */}
        {activeTab === 'questions' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              {bn ? 'কুইজ ও সুরক্ষিত প্রশ্নব্যাংক' : 'Quizzes & Protected Question Bank'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {bn
                ? 'সকল সঠিক উত্তর ও ব্যাখ্যা কেবল সার্ভার ও অ্যাডমিন/শিক্ষক RLS স্তরে সংরক্ষিত থাকে।'
                : 'Answer keys are isolated server-side and behind educator-only RLS policies.'}
            </p>
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {quizzes.map((q) => (
                <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{bn ? q.title_bn : q.title_en}</p>
                    <p className="text-xs text-slate-500">
                      Class {q.grade_number} · {q.mode.replace('_', ' ')} · {q.difficulty}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-[#006A4E]">
                    {q.question_count} Q · Pass {q.pass_percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TEACHERS CMS */}
        {activeTab === 'teachers' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              {bn ? 'শিক্ষক ব্যবস্থাপনা ও অনুমোদন' : 'Teacher Directory & Verification'}
            </h2>
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {teachers.map((t) => (
                <div key={t.user_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{t.full_name}</p>
                    <p className="text-xs text-slate-500">
                      {t.institution_name} · {t.qualification}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold capitalize text-slate-700">
                      {t.verification_status}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleToggleTeacherStatus(t.user_id)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#006A4E]"
                    >
                      {t.verification_status === 'verified'
                        ? bn
                          ? 'স্থগিত করুন'
                          : 'Suspend'
                        : bn
                        ? 'অনুমোদন দিন'
                        : 'Verify'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STUDENTS CMS */}
        {activeTab === 'students' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              {bn ? 'শিক্ষার্থী তালিকা' : 'Student Records'}
            </h2>
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {students.map((st) => (
                <div key={st.user_id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{st.full_name}</p>
                    <p className="text-xs text-slate-500">
                      {st.school_name} · Class {st.grade_number} · {st.district}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs text-slate-600">{st.student_code}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MATERIALS CMS */}
        {activeTab === 'materials' && (
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              {bn ? 'সকল স্টাডি ম্যাটেরিয়াল' : 'All Learning Materials'}
            </h2>
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {(catalog?.materials ?? []).map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-slate-900">{bn ? m.title_bn : m.title_en}</p>
                    <p className="text-xs text-slate-500">
                      {m.material_type.replace('_', ' ')} · {m.author_name || 'Educator'}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#006A4E]">
                    {m.is_published ? 'Published' : 'Hidden'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PorashonaShell>
  );
}
