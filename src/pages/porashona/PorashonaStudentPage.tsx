import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, GraduationCap, KeyRound, Save } from 'lucide-react';
import { PorashonaShell } from '../../components/PorashonaShell'; import { SampleDataNotice } from '../../components/SampleDataNotice';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  fetchPorashonaCatalog,
  fetchStudentProfile,
  loadCompletedLessonIds,
  loadLocalSavedStudyResources,
  loadQuizAttemptHistorySync,
  upsertStudentProfile,
} from '../../lib/porashonaRepo';
import type { SavedStudyResource, StudentProfileRecord } from '../../types/porashona';

export function PorashonaStudentPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const bn = language === 'bn';

  const [profile, setProfile] = useState<StudentProfileRecord | null>(null);
  const [fullName, setFullName] = useState('');
  const [gradeNumber, setGradeNumber] = useState(8);
  const [schoolName, setSchoolName] = useState('');
  const [district, setDistrict] = useState('');
  const [medium, setMedium] = useState<'bangla' | 'english_version' | 'madrasa'>('bangla');
  const [studyGoal, setStudyGoal] = useState(45);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const [totalLessons, setTotalLessons] = useState(7);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [savedResources, setSavedResources] = useState<SavedStudyResource[]>([]);
  const attempts = loadQuizAttemptHistorySync();

  useEffect(() => {
    setCompletedIds(loadCompletedLessonIds());
    setSavedResources(loadLocalSavedStudyResources());

    Promise.all([fetchStudentProfile(user?.id), fetchPorashonaCatalog()]).then(([stud, cat]) => {
      setProfile(stud);
      setFullName(stud.full_name);
      setGradeNumber(stud.grade_number || 8);
      setSchoolName(stud.school_name);
      setDistrict(stud.district);
      setMedium(stud.medium);
      setStudyGoal(stud.study_goal_minutes || 45);
      setTotalLessons(cat.lessons.length);
    });
  }, [user?.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveNotice(null);

    const res = await upsertStudentProfile(
      {
        full_name: fullName.trim() || (bn ? 'শিক্ষার্থী' : 'Student'),
        grade_number: gradeNumber,
        school_name: schoolName.trim(),
        district: district.trim(),
        medium,
        study_goal_minutes: studyGoal,
      },
      user?.id,
    );

    setProfile(res.record);
    setSaving(false);

    if (res.error) {
      setSaveNotice(res.error);
    } else if (res.persistedToSupabase) {
      setSaveNotice(
        bn
          ? 'শিক্ষার্থী প্রোফাইল Supabase ডাটাবেসে সংরক্ষিত হয়েছে।'
          : 'Student profile saved to Supabase.',
      );
    } else {
      setSaveNotice(
        bn
          ? 'নমুনা মোডে প্রোফাইল আপডেট হয়েছে। স্থায়ী সংরক্ষণের জন্য Supabase সংযুক্ত করে সাইন ইন করুন।'
          : 'Profile updated in local sample mode. Sign in with Supabase configured for cloud persistence.',
      );
    }
  };

  const completionPct =
    totalLessons > 0 ? Math.min(100, Math.round((completedIds.length / totalLessons) * 100)) : 0;

  return (
    <PorashonaShell> <SampleDataNotice source="sample" />
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                PORASHONA 360 · {bn ? 'শিক্ষার্থী নিবন্ধন ও প্রোফাইল' : 'Student Registration & Hub'}
              </p>
              <h1 className="font-display mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {bn ? 'শিক্ষার্থী প্রোফাইল, অগ্রগতি ও সংরক্ষিত পাঠ' : 'Student Profile, Progress & Saved Resources'}
              </h1>
            </div>

            {profile && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <KeyRound className="h-3.5 w-3.5 text-[#006A4E]" aria-hidden="true" />
                  <span>{bn ? 'অভিভাবক সংযোগ কোড' : 'Guardian Link Code'}</span>
                </div>
                <p className="font-mono-num mt-1 text-sm font-bold text-[#061428]">
                  {profile.guardian_link_code}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {bn ? 'আইডি:' : 'ID:'} <span className="font-mono-num">{profile.student_code}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Student Registration / Profile Form */}
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <GraduationCap className="h-5 w-5 text-[#006A4E]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'শিক্ষার্থী তথ্য হালনাগাদ' : 'Student Enrollment Profile'}
              </h2>
            </div>

            {saveNotice && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
                {saveNotice}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {bn ? 'পূর্ণ নাম' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {bn ? 'শ্রেণি নির্বাচন (১ম–৮ম)' : 'Class Level (Class 1–8)'}
                </label>
                <select
                  value={gradeNumber}
                  onChange={(e) => setGradeNumber(Number(e.target.value))}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((g) => (
                    <option key={g} value={g}>
                      {bn ? `${g}ম শ্রেণি` : `Class ${g}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {bn ? 'বিদ্যালয়ের নাম' : 'School Name'}
                </label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {bn ? 'জেলা' : 'District'}
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {bn ? 'শিক্ষা মাধ্যম' : 'Study Medium'}
                </label>
                <select
                  value={medium}
                  onChange={(e) =>
                    setMedium(e.target.value as 'bangla' | 'english_version' | 'madrasa')
                  }
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                >
                  <option value="bangla">{bn ? 'বাংলা মাধ্যম' : 'Bangla Medium'}</option>
                  <option value="english_version">
                    {bn ? 'ইংরেজি ভার্সন' : 'English Version'}
                  </option>
                  <option value="madrasa">{bn ? 'মাদরাসা ধারা' : 'Madrasa Stream'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {bn ? 'দৈনিক পড়ার লক্ষ্য (মিনিট)' : 'Daily Study Goal (minutes)'}
                </label>
                <input
                  type="number"
                  min={15}
                  max={240}
                  value={studyGoal}
                  onChange={(e) => setStudyGoal(Number(e.target.value))}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 font-mono-num text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#00825F] disabled:opacity-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {saving
                    ? bn
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Saving...'
                    : bn
                    ? 'প্রোফাইল সংরক্ষণ করুন'
                    : 'Save Student Profile'}
                </span>
              </button>
            </div>
          </form>

          {/* Right Column: Progress & Saved Study Resources */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {bn ? 'শেখার অগ্রগতি' : 'Learning Progress'}
                </h2>
                <span className="font-mono-num text-sm font-bold text-[#006A4E]">
                  {completionPct}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#006A4E]"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs">
                <div>
                  <p className="text-slate-500">{bn ? 'সম্পন্ন পাঠ' : 'Completed Lessons'}</p>
                  <p className="font-mono-num mt-1 text-lg font-bold text-slate-900">
                    {completedIds.length} / {totalLessons}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">{bn ? 'মোট কুইজ পরীক্ষা' : 'Quizzes Taken'}</p>
                  <p className="font-mono-num mt-1 text-lg font-bold text-slate-900">
                    {attempts.length}
                  </p>
                </div>
              </div>
              <Link
                to={`/modules/porashona-360/subjects?grade=${gradeNumber}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] hover:underline"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{bn ? 'পড়া চালিয়ে যান' : 'Continue studying'}</span>
              </Link>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {bn ? 'সংরক্ষিত রিসোর্স' : 'Saved Study Resources'}
                </h2>
                <Bookmark className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
              </div>

              {savedResources.length > 0 ? (
                <ul className="mt-4 divide-y divide-slate-100">
                  {savedResources.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {bn ? item.title_bn : item.title_en}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.resource_type} · {item.subtitle}
                        </p>
                      </div>
                      <Link
                        to={item.url_path}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#006A4E] hover:underline shrink-0"
                      >
                        <span>{bn ? 'খুলুন' : 'Open'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  {bn
                    ? 'কোনো পাঠ বা নোট সংরক্ষিত নেই। বিষয় ও অধ্যায় পাতা থেকে "সংরক্ষণ করুন" বাটনে ক্লিক করুন।'
                    : 'No saved resources yet. Click "Save Lesson" or "Save" on any study note to bookmark it here.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </PorashonaShell>
  );
}
