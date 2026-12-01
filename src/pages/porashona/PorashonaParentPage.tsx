import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarCheck2,
  CheckCircle2,
  Link2,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PorashonaShell } from '../../components/PorashonaShell';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  fetchLinkedStudentsForParent,
  loadCompletedLessonIds,
  loadQuizAttemptHistorySync,
} from '../../lib/porashonaRepo';
import type { AttendanceRecord, ParentStudentLinkRecord } from '../../types/porashona';

export function PorashonaParentPage() {
  const { language } = useLanguage();
  const { user, notifications } = useAuth();
  const bn = language === 'bn';

  const [links, setLinks] = useState<ParentStudentLinkRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [source, setSource] = useState<'supabase' | 'sample'>('sample');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  // Link request form state
  const [linkCodeInput, setLinkCodeInput] = useState('');
  const [relationship, setRelationship] = useState<'mother' | 'father' | 'guardian'>('guardian');
  const [linkNotice, setLinkNotice] = useState<string | null>(null);

  const completedLessons = loadCompletedLessonIds();
  const attempts = loadQuizAttemptHistorySync();

  useEffect(() => {
    fetchLinkedStudentsForParent(user?.id).then((res) => {
      setLinks(res.links);
      setAttendance(res.attendance);
      setSource(res.source);
      const firstApproved = res.links.find((l) => l.status === 'approved');
      if (firstApproved) {
        setSelectedStudentId(firstApproved.student_user_id);
      }
    });
  }, [user?.id]);

  const approvedLinks = links.filter((l) => l.status === 'approved');
  const activeLink =
    approvedLinks.find((l) => l.student_user_id === selectedStudentId) ?? approvedLinks[0] ?? null;

  const activeAttendance = attendance.filter(
    (a) => !activeLink || a.student_user_id === activeLink.student_user_id,
  );

  const handleRequestLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = linkCodeInput.trim().toUpperCase();
    if (!code) return;
    setLinkNotice(null);

    if (isSupabaseConfigured && supabase && user) {
      // Look up student via guardian link code (requires student approval before data is visible)
      const { data: studentRow } = await supabase
        .from('student_profiles')
        .select('user_id')
        .eq('guardian_link_code', code)
        .maybeSingle();

      if (!studentRow) {
        setLinkNotice(
          bn
            ? 'এই লিংক কোডটি পাওয়া যায়নি। শিক্ষার্থীর প্রোফাইল থেকে সঠিক কোড যাচাই করুন।'
            : 'No student matched that guardian link code. Please verify the code from the Student Hub.',
        );
        return;
      }

      const { error } = await supabase.from('parent_student_links').insert({
        parent_user_id: user.id,
        student_user_id: studentRow.user_id,
        relationship,
        status: 'pending',
      });

      if (error) {
        setLinkNotice(error.message);
        return;
      }

      setLinkNotice(
        bn
          ? 'সংযোগ অনুরোধ পাঠানো হয়েছে। শিক্ষার্থী বা অ্যাডমিন অনুমোদন করলে তথ্য দেখা যাবে।'
          : 'Link request submitted. Student data remains hidden until approved by the student or an admin.',
      );
      setLinkCodeInput('');
      return;
    }

    setLinkNotice(
      bn
        ? 'নমুনা মোডে অনুরোধ প্রদর্শিত হয়েছে। লাইভ অভিভাবক-শিক্ষার্থী যাচাইয়ের জন্য Supabase সংযুক্ত করুন।'
        : 'Preview request logged. Connect Supabase and sign in to enforce live parent-student link approval.',
    );
    setLinkCodeInput('');
  };

  const eduNotifications = notifications.filter(
    (n) => n.module_key === 'porashona-360' || n.module_key === 'platform',
  );

  return (
    <PorashonaShell>
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#006A4E]">
                PORASHONA 360 · {bn ? 'গোপনীয়তা-সুরক্ষিত অভিভাবক ড্যাশবোর্ড' : 'Privacy-Isolated Parent Dashboard'}
              </p>
              <h1 className="font-display mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                {bn ? 'অভিভাবক পোর্টাল — সংযুক্ত শিক্ষার্থীর অগ্রগতি' : 'Parent Portal — Linked Student Progress'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                {bn
                  ? 'অভিভাবকরা শুধুমাত্র তাদের অ্যাকাউন্টের সাথে অনুমোদিতভাবে যুক্ত শিক্ষার্থীর পড়াশোনা, পরীক্ষার ফল ও উপস্থিতি দেখতে পারেন।'
                  : 'Parents can only access progress, exam results, and attendance for students explicitly linked and approved on their account.'}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700">
              <ShieldCheck className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
              <span>{bn ? 'কঠোর সংযোগ-ভিত্তিক অনুমতি সক্রিয়' : 'Approved-link RLS enforced'}</span>
            </div>
          </div>
        </div>

        <SampleDataNotice source={source} />

        {/* Linked Student Switcher & New Link Request */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'অনুমোদিত সংযুক্ত শিক্ষার্থী' : 'Approved Linked Students'}
              </h2>
            </div>

            {approvedLinks.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-3">
                {approvedLinks.map((lnk) => {
                  const active = lnk.student_user_id === activeLink?.student_user_id;
                  return (
                    <button
                      key={lnk.id}
                      type="button"
                      onClick={() => setSelectedStudentId(lnk.student_user_id)}
                      className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                        active
                          ? 'border-[#061428] bg-[#061428] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-[#006A4E]'
                      }`}
                    >
                      <p className="text-sm font-bold">{lnk.student_name}</p>
                      <p className={`mt-0.5 text-xs ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {bn ? `${lnk.grade_number}ম শ্রেণি` : `Class ${lnk.grade_number}`} ·{' '}
                        <span className="font-mono-num">{lnk.student_code}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <p>
                  {bn
                    ? 'আপনার অ্যাকাউন্টের সাথে এখনো কোনো অনুমোদিত শিক্ষার্থী সংযুক্ত নেই। ডান পাশের ফর্ম দিয়ে শিক্ষার্থীর কোড ব্যবহার করে সংযোগের অনুরোধ পাঠান।'
                    : 'No approved student is linked to this parent account yet. Use the form on the right to request a verified link using your child’s Guardian Link Code.'}
                </p>
              </div>
            )}
          </div>

          {/* Request Student Link Form */}
          <form
            onSubmit={handleRequestLink}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-slate-900">
                {bn ? 'শিক্ষার্থী সংযুক্ত করুন' : 'Link a Student Account'}
              </h2>
            </div>
            {linkNotice && (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                {linkNotice}
              </p>
            )}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                value={linkCodeInput}
                onChange={(e) => setLinkCodeInput(e.target.value)}
                placeholder={bn ? 'কোড (যেমন: LINK-801BND)' : 'Code (e.g. LINK-801BND)'}
                className="min-h-[40px] rounded-lg border border-slate-300 px-3 font-mono-num text-xs"
              />
              <select
                value={relationship}
                onChange={(e) =>
                  setRelationship(e.target.value as 'mother' | 'father' | 'guardian')
                }
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs"
              >
                <option value="mother">{bn ? 'মা' : 'Mother'}</option>
                <option value="father">{bn ? 'বাবা' : 'Father'}</option>
                <option value="guardian">{bn ? 'অভিভাবক' : 'Guardian'}</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00825F]"
            >
              <span>{bn ? 'অনুমোদনের অনুরোধ পাঠান' : 'Request Verified Link'}</span>
            </button>
          </form>
        </div>

        {/* Linked Student Insights (Only rendered when an approved link exists) */}
        {activeLink && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Progress & Exam Results */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {bn ? 'শেখার অগ্রগতি ও কার্যকলাপ' : 'Student Progress & Learning Activity'}
                </h2>
                <div className="mt-4 grid grid-cols-3 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-500">{bn ? 'সম্পন্ন পাঠ' : 'Lessons Done'}</p>
                    <p className="font-mono-num mt-1 text-xl font-bold text-slate-900">
                      {completedLessons.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">{bn ? 'কুইজ ও পরীক্ষা' : 'Assessments'}</p>
                    <p className="font-mono-num mt-1 text-xl font-bold text-slate-900">
                      {attempts.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">{bn ? 'সর্বশেষ ফল' : 'Latest Score'}</p>
                    <p className="font-mono-num mt-1 text-xl font-bold text-[#006A4E]">
                      {attempts[0] ? `${attempts[0].percentage}%` : '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {bn ? 'পরীক্ষার ফলাফল' : 'Exam & Quiz Results'}
                </h2>
                <ul className="mt-4 divide-y divide-slate-100">
                  {attempts.slice(0, 5).map((a) => (
                    <li key={a.attempt_id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {bn ? a.quiz_title_bn : a.quiz_title_en}
                        </p>
                        <p className="text-xs text-slate-500">
                          {bn ? a.subject_name_bn : a.subject_name_en} ·{' '}
                          <span className="font-mono-num">
                            {a.score}/{a.max_score}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`font-mono-num text-sm font-bold shrink-0 ${
                          a.passed ? 'text-[#006A4E]' : 'text-[#F42A41]'
                        }`}
                      >
                        {a.percentage}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Attendance & Parent Notifications */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {bn ? 'উপস্থিতির তথ্য' : 'Attendance Information'}
                  </h2>
                  <CalendarCheck2 className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
                </div>
                {activeAttendance.length > 0 ? (
                  <ul className="mt-4 divide-y divide-slate-100 text-xs">
                    {activeAttendance.map((rec) => (
                      <li key={rec.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                        <div>
                          <p className="font-mono-num font-semibold text-slate-900">
                            {rec.attendance_date}
                          </p>
                          {rec.note && <p className="text-slate-500">{rec.note}</p>}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold capitalize ${
                            rec.status === 'present'
                              ? 'text-[#006A4E]'
                              : rec.status === 'late'
                              ? 'text-amber-700'
                              : 'text-[#F42A41]'
                          }`}
                        >
                          {rec.status === 'present' && (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {rec.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    {bn
                      ? 'বিদ্যালয় বা শিক্ষক উপস্থিতি রেকর্ড কনফিগার করলে এখানে দেখা যাবে।'
                      : 'Attendance logs will appear here once configured by the student’s school or teacher.'}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {bn ? 'অভিভাবক বিজ্ঞপ্তি' : 'Notifications'}
                  </h2>
                  <Bell className="h-4 w-4 text-slate-400" aria-hidden="true" />
                </div>
                {eduNotifications.length > 0 ? (
                  <ul className="mt-3 divide-y divide-slate-100 text-xs">
                    {eduNotifications.slice(0, 4).map((n) => (
                      <li key={n.id} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="font-semibold text-slate-900">
                          {bn ? n.title_bn : n.title_en}
                        </p>
                        <p className="mt-0.5 text-slate-600">{bn ? n.body_bn : n.body_en}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-slate-500">
                    {bn
                      ? 'নতুন পরীক্ষার ফলাফল, উপস্থিতি বা শিক্ষকের বার্তা এখানে তাৎক্ষণিক যুক্ত হবে।'
                      : 'New exam results, attendance updates, and teacher alerts will appear here.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </PorashonaShell>
  );
}
