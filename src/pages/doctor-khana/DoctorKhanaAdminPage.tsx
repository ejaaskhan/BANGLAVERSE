import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Flag,
  Lock,
  ShieldCheck,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell'; import { SampleDataNotice } from '../../components/SampleDataNotice';
import {
  adminUpdateAppointmentStatus,
  adminUpdateDoctorVerification,
  fetchAllAppointmentsForAdmin,
  fetchDoctorsDirectory,
  fetchFacilitiesDirectory,
  fetchHealthArticles,
} from '../../lib/doctorKhanaRepo';
import type {
  AppointmentRecord,
  AppointmentStatus,
  DoctorRecord,
  FacilityRecord,
  HealthArticleRecord,
  VerificationStatus,
} from '../../types/doctorKhana';
import type { ContentReportRecord } from '../../types/ecosystem';

type AdminTab = 'doctors' | 'facilities' | 'appointments' | 'articles' | 'reports';

export function DoctorKhanaAdminPage() {
  const { language } = useLanguage();
  const { user, roles } = useAuth();
  const isBn = language === 'bn';

  const isAuthorizedAdmin =
    !isSupabaseConfigured ||
    roles.includes('admin') ||
    roles.includes('moderator') || roles.includes('super_admin');

  const [activeTab, setActiveTab] = useState<AdminTab>('doctors');
  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [facilities, setFacilities] = useState<FacilityRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [articles, setArticles] = useState<HealthArticleRecord[]>([]);
  const [reports, setReports] = useState<ContentReportRecord[]>([]);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchDoctorsDirectory(),
      fetchFacilitiesDirectory(),
      fetchAllAppointmentsForAdmin(),
      fetchHealthArticles(),
    ]).then(([docRes, facRes, apptRes, artRes]) => {
      if (!active) return;
      setDoctors(docRes.doctors);
      setFacilities(facRes.facilities);
      setAppointments(apptRes);
      setArticles(artRes.articles);

      try {
        const raw = window.localStorage.getItem('banglaverse_content_reports');
        if (raw) {
          const parsed = JSON.parse(raw) as ContentReportRecord[];
          if (Array.isArray(parsed)) {
            setReports(
              parsed.filter(
                (r) =>
                  r.target_title.startsWith('[Doctor]') ||
                  r.target_title.startsWith('[Facility]') ||
                  r.target_type === 'local_service',
              ),
            );
          }
        }
      } catch {
        // ignore storage errors
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleDoctorVerify = async (docId: string, newStatus: VerificationStatus) => {
    const note = notesById[docId] || '';
    const res = await adminUpdateDoctorVerification(docId, newStatus, note, user?.id);
    setDoctors((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, verification_status: newStatus } : d)),
    );
    setStatusBanner(
      res.persistedToSupabase
        ? isBn
          ? 'চিকিৎসকের যাচাইকরণ অবস্থা Supabase-এ হালনাগাদ ও লগ করা হয়েছে।'
          : 'Doctor verification status updated and logged in Supabase.'
        : isBn
        ? 'প্রিভিউ মোডে যাচাইকরণ অবস্থা হালনাগাদ হয়েছে (Supabase সংযুক্ত হলে স্থায়ীভাবে সংরক্ষিত হবে)।'
        : 'Verification status updated in preview state (persists to provider_verifications when Supabase is connected).',
    );
  };

  const handleFacilityVerify = (facId: string, newStatus: VerificationStatus) => {
    setFacilities((prev) =>
      prev.map((f) =>
        f.id === facId
          ? {
              ...f,
              verification_status: newStatus,
              hours_verified: newStatus === 'verified',
            }
          : f,
      ),
    );
    setStatusBanner(
      isBn
        ? 'প্রতিষ্ঠানের যাচাইকরণ অবস্থা হালনাগাদ করা হয়েছে।'
        : 'Facility verification status updated.',
    );
  };

  const handleAppointmentDecision = async (
    apptId: string,
    newStatus: AppointmentStatus,
  ) => {
    const note = notesById[apptId] || '';
    const res = await adminUpdateAppointmentStatus(apptId, newStatus, note, user?.id);
    if (res.ok) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === apptId
            ? { ...a, status: newStatus, provider_note: note || a.provider_note }
            : a,
        ),
      );
      setStatusBanner(
        isBn
          ? `অ্যাপয়েন্টমেন্টের অবস্থা "${newStatus}" হিসেবে হালনাগাদ হয়েছে।`
          : `Appointment status updated to "${newStatus}".`,
      );
    }
  };

  const handleArticleStatus = (
    artId: string,
    status: HealthArticleRecord['moderation_status'],
  ) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === artId ? { ...a, moderation_status: status } : a)),
    );
    setStatusBanner(
      isBn
        ? 'স্বাস্থ্য নিবন্ধের প্রকাশনা অবস্থা হালনাগাদ করা হয়েছে।'
        : 'Health article moderation status updated.',
    );
  };

  const handleResolveReport = (reportId: string, status: 'resolved' | 'dismissed') => {
    setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
    setStatusBanner(
      isBn ? 'রিপোর্টটির অবস্থা হালনাগাদ করা হয়েছে।' : 'Report status updated.',
    );
  };

  return (
    <DoctorKhanaShell> <SampleDataNotice source="sample" />
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#006A4E]">
            {isBn ? 'হেলথকেয়ার অ্যাডমিন ও যাচাইকরণ কনসোল' : 'HEALTHCARE ADMIN & VERIFICATION'}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {isBn
              ? 'ডাক্তার, প্রতিষ্ঠান, অ্যাপয়েন্টমেন্ট ও নিবন্ধ যাচাইকরণ'
              : 'Provider Verification, Appointments & Content Moderation'}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            {isBn
              ? 'ভূমিকা-ভিত্তিক অনুমোদন (Admin / Moderator) ব্যবস্থার মাধ্যমে চিকিৎসকদের সনদ যাচাই, হাসপাতাল তালিকা হালনাগাদ, অ্যাপয়েন্টমেন্ট নিশ্চিতকরণ ও স্বাস্থ্য নিবন্ধ পরিচালনা করুন।'
              : 'Role-gated workspace for verifying doctor credentials, auditing hospital and clinic listings, confirming patient appointment requests, moderating health articles, and resolving user reports.'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!isAuthorizedAdmin ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
            <Lock className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="mt-4 text-base font-bold text-slate-900">
              {isBn ? 'অ্যাডমিন অনুমোদন প্রয়োজন' : 'Admin or Moderator Role Required'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs text-slate-600">
              {isBn
                ? 'এই যাচাইকরণ কনসোল কেবল অনুমোদিত হেলথকেয়ার অ্যাডমিন বা মডারেটরদের জন্য সংরক্ষিত।'
                : 'This verification console is restricted to authorized healthcare admins and moderators.'}
            </p>
            <Link
              to="/modules/digital-doctor-khana"
              className="mt-5 inline-flex rounded-md bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
            >
              {isBn ? 'ডিজিটাল ডাক্তার খানায় ফিরুন' : 'Back to Digital Doctor Khana'}
            </Link>
          </div>
        ) : (
          <>
            {!isSupabaseConfigured && (
              <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                {isBn
                  ? 'প্রিভিউ মোড: Supabase সংযুক্ত হলে এই কনসোলের সকল যাচাইকরণ ও অ্যাপয়েন্টমেন্ট নিশ্চিতকরণ ভূমিকা-ভিত্তিক RLS নীতিমালার মাধ্যমে ডেটাবেসে সংরক্ষিত হবে।'
                  : 'Preview Mode: Once Supabase credentials are configured, all verifications and appointment confirmations here are enforced server-side via admin/moderator RLS policies.'}
              </div>
            )}

            {statusBanner && (
              <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-[#006A4E]/30 bg-[#006A4E]/5 px-4 py-3 text-xs text-slate-800">
                <span>{statusBanner}</span>
                <button
                  type="button"
                  onClick={() => setStatusBanner(null)}
                  className="text-xs font-semibold text-[#006A4E] hover:underline"
                >
                  {isBn ? 'বন্ধ করুন' : 'Dismiss'}
                </button>
              </div>
            )}

            {/* Admin Tabs */}
            <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
              {[
                {
                  id: 'doctors' as AdminTab,
                  icon: Stethoscope,
                  bn: `ডাক্তার যাচাই (${doctors.length})`,
                  en: `Doctor Verification (${doctors.length})`,
                },
                {
                  id: 'facilities' as AdminTab,
                  icon: Building2,
                  bn: `প্রতিষ্ঠান তালিকা (${facilities.length})`,
                  en: `Provider Listings (${facilities.length})`,
                },
                {
                  id: 'appointments' as AdminTab,
                  icon: CalendarCheck,
                  bn: `অ্যাপয়েন্টমেন্ট (${appointments.length})`,
                  en: `Appointments (${appointments.length})`,
                },
                {
                  id: 'articles' as AdminTab,
                  icon: BookOpen,
                  bn: `স্বাস্থ্য নিবন্ধ (${articles.length})`,
                  en: `Health Articles (${articles.length})`,
                },
                {
                  id: 'reports' as AdminTab,
                  icon: Flag,
                  bn: `ব্যবহারকারীর রিপোর্ট (${reports.length})`,
                  en: `User Reports (${reports.length})`,
                },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#061428] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{isBn ? t.bn : t.en}</span>
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
                {isBn ? 'অ্যাডমিন তথ্য লোড হচ্ছে...' : 'Loading verification records...'}
              </div>
            ) : activeTab === 'doctors' ? (
              <div className="space-y-3">
                {doctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-lg border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {isBn ? doc.full_name_bn : doc.full_name_en}
                        </p>
                        <p className="text-xs text-slate-600">
                          {isBn ? doc.specialty_bn : doc.specialty_en} ·{' '}
                          {isBn ? doc.primary_facility_bn : doc.primary_facility_en} ({doc.division})
                        </p>
                      </div>
                      <span
                        className={`rounded border px-2.5 py-0.5 text-[11px] font-semibold ${
                          doc.verification_status === 'verified'
                            ? 'border-[#006A4E]/30 bg-[#006A4E]/10 text-[#006A4E]'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {doc.verification_status}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={notesById[doc.id] || ''}
                        onChange={(e) =>
                          setNotesById((prev) => ({ ...prev, [doc.id]: e.target.value }))
                        }
                        placeholder={
                          isBn
                            ? 'যাচাইকরণ নোট (যেমন: বিএমডিসি সনদ ও হাসপাতালের আইডি পর্যালোচিত)'
                            : 'Audit note (e.g., BMDC registration & hospital letter reviewed)'
                        }
                        className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-[#006A4E] focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDoctorVerify(doc.id, 'verified')}
                          className="inline-flex items-center gap-1 rounded-md bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>{isBn ? 'যাচাই অনুমোদন' : 'Mark Verified'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDoctorVerify(doc.id, 'unverified')}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {isBn ? 'অযাচাইকৃত' : 'Unverify'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeTab === 'facilities' ? (
              <div className="space-y-3">
                {facilities.map((fac) => (
                  <div
                    key={fac.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {isBn ? fac.name_bn : fac.name_en}
                      </p>
                      <p className="text-xs text-slate-600">
                        {fac.category.replace('_', ' ')} · {fac.district}, {fac.division} ·{' '}
                        {fac.hours_verified
                          ? isBn
                            ? 'সময়সূচি যাচাইকৃত'
                            : 'Hours verified'
                          : isBn
                          ? 'সময়সূচি অযাচাইকৃত'
                          : 'Hours unverified'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {fac.verification_status}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleFacilityVerify(
                            fac.id,
                            fac.verification_status === 'verified' ? 'unverified' : 'verified',
                          )
                        }
                        className="rounded-md bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                      >
                        {fac.verification_status === 'verified'
                          ? isBn
                            ? 'অযাচাইকৃত করুন'
                            : 'Revoke Verification'
                          : isBn
                          ? 'যাচাই অনুমোদন'
                          : 'Approve Listing'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeTab === 'appointments' ? (
              <div className="space-y-3">
                {appointments.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                    {isBn
                      ? 'এখনও কোনো অ্যাপয়েন্টমেন্ট অনুরোধ জমা পড়েনি।'
                      : 'No patient appointment requests submitted yet.'}
                  </div>
                ) : (
                  appointments.map((appt) => (
                    <div
                      key={appt.id}
                      className="rounded-lg border border-slate-200 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {appt.patient_name} → {appt.doctor_name_snapshot}
                          </p>
                          <p className="text-xs text-slate-600 tabular-nums">
                            {appt.preferred_date} ({appt.preferred_time_slot}) ·{' '}
                            {appt.consultation_mode} · {appt.patient_phone}
                          </p>
                        </div>
                        <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {appt.status}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={notesById[appt.id] ?? appt.provider_note}
                          onChange={(e) =>
                            setNotesById((prev) => ({ ...prev, [appt.id]: e.target.value }))
                          }
                          placeholder={
                            isBn
                              ? 'রোগীর জন্য নিশ্চিতকরণ বার্তা বা সময়সূচি নোট'
                              : 'Provider confirmation or rescheduling note for patient'
                          }
                          className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:border-[#006A4E] focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAppointmentDecision(appt.id, 'confirmed')}
                            className="inline-flex items-center gap-1 rounded-md bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{isBn ? 'নিশ্চিত করুন' : 'Confirm'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAppointmentDecision(appt.id, 'rescheduled')}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {isBn ? 'পুনর্নির্ধারণ' : 'Reschedule'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAppointmentDecision(appt.id, 'cancelled')}
                            className="inline-flex items-center gap-1 rounded-md border border-[#F42A41]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#F42A41] hover:bg-[#F42A41]/5"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>{isBn ? 'বাতিল' : 'Cancel'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : activeTab === 'articles' ? (
              <div className="space-y-3">
                {articles.map((art) => (
                  <div
                    key={art.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {isBn ? art.title_bn : art.title_en}
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {art.source_organization} · {isBn ? 'পর্যালোচনা:' : 'Reviewed:'}{' '}
                        {art.reviewed_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {art.moderation_status}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleArticleStatus(
                            art.id,
                            art.moderation_status === 'published' ? 'archived' : 'published',
                          )
                        }
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {art.moderation_status === 'published'
                          ? isBn
                            ? 'আর্কাইভ করুন'
                            : 'Archive'
                          : isBn
                          ? 'প্রকাশ করুন'
                          : 'Publish'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {reports.length === 0 ? (
                  <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                    {isBn
                      ? 'কোনো স্বাস্থ্যসেবা রিপোর্ট বর্তমানে খোলা নেই।'
                      : 'No healthcare listing reports submitted yet.'}
                  </div>
                ) : (
                  reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{rep.target_title}</p>
                        <p className="text-xs text-slate-600">
                          {rep.reason} — {rep.details}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {rep.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleResolveReport(rep.id, 'resolved')}
                          className="rounded-md bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                        >
                          {isBn ? 'সমাধান' : 'Resolve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveReport(rep.id, 'dismissed')}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {isBn ? 'খারিজ' : 'Dismiss'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </section>
    </DoctorKhanaShell>
  );
}
