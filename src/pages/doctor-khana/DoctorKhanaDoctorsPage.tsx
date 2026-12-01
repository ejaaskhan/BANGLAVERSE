import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  Building2,
  CalendarPlus,
  ChevronRight,
  Flag,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Video,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell';
import { DetailDrawer } from '../../components/DetailDrawer';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { ReportContentModal } from '../../components/ReportContentModal';
import { BANGLADESH_DIVISIONS, HEALTHCARE_SPECIALTIES } from '../../data/doctorKhanaData';
import {
  fetchDoctorsDirectory,
  loadLocalSavedDoctors,
  toggleSavedDoctor,
} from '../../lib/doctorKhanaRepo';
import type { DoctorRecord, SavedDoctorRecord } from '../../types/doctorKhana';

export function DoctorKhanaDoctorsPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const isBn = language === 'bn';
  const [searchParams, setSearchParams] = useSearchParams();

  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [source, setSource] = useState<'supabase' | 'sample'>('sample');
  const [loading, setLoading] = useState(true);
  const [savedDoctors, setSavedDoctors] = useState<SavedDoctorRecord[]>(() =>
    loadLocalSavedDoctors(),
  );

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') || 'all');
  const [division, setDivision] = useState(searchParams.get('division') || 'all');
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'verified' | 'unverified'>(
    'all',
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [drawerDoctor, setDrawerDoctor] = useState<DoctorRecord | null>(null);
  const [reportTarget, setReportTarget] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetchDoctorsDirectory().then((res) => {
      if (!active) return;
      setDoctors(res.doctors);
      setSource(res.source);
      if (res.doctors.length > 0) {
        setSelectedDoctorId(res.doctors[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctors.filter((doc) => {
      if (specialty !== 'all' && doc.specialty_key !== specialty) return false;
      if (division !== 'all' && doc.division !== division) return false;
      if (verificationFilter === 'verified' && doc.verification_status !== 'verified') return false;
      if (verificationFilter === 'unverified' && doc.verification_status === 'verified') return false;
      if (!q) return true;
      return (
        doc.full_name_en.toLowerCase().includes(q) ||
        doc.full_name_bn.toLowerCase().includes(q) ||
        doc.specialty_en.toLowerCase().includes(q) ||
        doc.specialty_bn.toLowerCase().includes(q) ||
        doc.primary_facility_en.toLowerCase().includes(q) ||
        doc.primary_facility_bn.toLowerCase().includes(q) ||
        doc.district.toLowerCase().includes(q) ||
        doc.division.toLowerCase().includes(q)
      );
    });
  }, [doctors, query, specialty, division, verificationFilter]);

  const selectedDoctor = useMemo(
    () =>
      filteredDoctors.find((d) => d.id === selectedDoctorId) || filteredDoctors[0] || null,
    [filteredDoctors, selectedDoctorId],
  );

  const savedIds = useMemo(
    () => new Set(savedDoctors.map((item) => item.doctor_ref_id)),
    [savedDoctors],
  );

  const handleToggleSave = async (doctor: DoctorRecord) => {
    const updated = await toggleSavedDoctor(doctor, user?.id);
    setSavedDoctors(updated);
  };

  const resetFilters = () => {
    setQuery('');
    setSpecialty('all');
    setDivision('all');
    setVerificationFilter('all');
    setSearchParams({});
  };

  return (
    <DoctorKhanaShell>
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#006A4E]">
            {isBn ? 'ডাক্তার ডিরেক্টরি' : 'DOCTOR DIRECTORY'}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {isBn
              ? 'বিশেষজ্ঞ ও চিকিৎসক অনুসন্ধান করুন'
              : 'Discover Doctors Across Bangladesh'}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            {isBn
              ? 'বিভাগ, বিশেষত্ব এবং যাচাইকরণ অবস্থা অনুযায়ী চিকিৎসক খুঁজুন। কেবল অনুমোদিত ও পর্যালোচিত প্রোফাইলেই যাচাইকৃত সনদ দেখানো হয়; নমুনা প্রোফাইল স্পষ্টভাবে চিহ্নিত রয়েছে।'
              : 'Search doctors by specialty, division, and verification status. Verified credentials are shown only after independent review; unverified and sample listings are clearly labeled.'}
          </p>

          <div className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'নাম, বিশেষত্ব, হাসপাতাল বা জেলা...'
                    : 'Doctor name, specialty, hospital, district...'
                }
                className="w-full rounded-md border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                aria-label={isBn ? 'বিশেষত্ব' : 'Specialty'}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              >
                <option value="all">{isBn ? 'সকল বিশেষত্ব' : 'All Specialties'}</option>
                {HEALTHCARE_SPECIALTIES.map((sp) => (
                  <option key={sp.key} value={sp.key}>
                    {isBn ? sp.bn : sp.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <select
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                aria-label={isBn ? 'বিভাগ' : 'Division'}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              >
                <option value="all">{isBn ? 'সকল ৮টি বিভাগ' : 'All 8 Divisions'}</option>
                {BANGLADESH_DIVISIONS.map((div) => (
                  <option key={div.key} value={div.key}>
                    {isBn ? div.bn : div.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={verificationFilter}
                onChange={(e) =>
                  setVerificationFilter(e.target.value as 'all' | 'verified' | 'unverified')
                }
                aria-label={isBn ? 'যাচাইকরণ অবস্থা' : 'Verification status'}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
              >
                <option value="all">{isBn ? 'সকল অবস্থা' : 'All Statuses'}</option>
                <option value="verified">{isBn ? 'কেবল যাচাইকৃত' : 'Verified Only'}</option>
                <option value="unverified">
                  {isBn ? 'অযাচাইকৃত / নমুনা' : 'Unverified / Sample'}
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <SampleDataNotice
          source={source}
          customMessage={
            isBn
              ? 'সতর্কতা: এখানে প্রদর্শিত নমুনা ডাক্তার প্রোফাইলগুলো কাল্পনিক ও অযাচাইকৃত। কোনো সনদ, বিএমডিসি নিবন্ধন বা হাসপাতালের সংযুক্তি যাচাই ব্যতীত নিশ্চিত হিসেবে দেখানো হয় না।'
              : 'Notice: Sample doctor profiles shown here are illustrative and unverified. Credentials, BMDC registrations, and hospital affiliations are displayed as verified only after official review.'
          }
          className="mb-6"
        />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
          <p className="tabular-nums">
            {isBn
              ? `মোট ${filteredDoctors.length} জন চিকিৎসক প্রদর্শিত হচ্ছে`
              : `Showing ${filteredDoctors.length} doctor profile${filteredDoctors.length === 1 ? '' : 's'}`}
          </p>
          {(query || specialty !== 'all' || division !== 'all' || verificationFilter !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#006A4E] hover:underline"
            >
              {isBn ? 'ফিল্টার রিসেট করুন' : 'Reset filters'}
            </button>
          )}
        </div>

        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            {isBn ? 'চিকিৎসক তালিকা লোড হচ্ছে...' : 'Loading doctor directory...'}
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
            <Stethoscope className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-900">
              {isBn
                ? 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো চিকিৎসক পাওয়া যায়নি।'
                : 'No doctor profiles match your current filters.'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {isBn
                ? 'যদি কেবল "যাচাইকৃত" নির্বাচন করে থাকেন, তবে অনুমোদিত চিকিৎসক যুক্ত না হওয়া পর্যন্ত তালিকা ফাঁকা থাকতে পারে।'
                : 'If you filtered by "Verified Only", profiles will appear once reviewed and verified by healthcare admins.'}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-md bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
            >
              {isBn ? 'সকল তালিকা দেখুন' : 'Show all listings'}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left List */}
            <div className="space-y-3 lg:col-span-7">
              {filteredDoctors.map((doc) => {
                const isSelected = selectedDoctor?.id === doc.id;
                const isSaved = savedIds.has(doc.id);
                const isVerified = doc.verification_status === 'verified';

                return (
                  <article
                    key={doc.id}
                    onClick={() => setSelectedDoctorId(doc.id)}
                    className={`cursor-pointer rounded-lg border bg-white p-5 transition-colors ${
                      isSelected
                        ? 'border-[#006A4E] ring-1 ring-[#006A4E]/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#006A4E]">
                            {isBn ? doc.specialty_bn : doc.specialty_en}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-600">
                            {doc.district}, {doc.division}
                          </span>
                          <span className="text-slate-300">·</span>
                          {isVerified ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#006A4E]">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              {isBn ? 'যাচাইকৃত' : 'Verified'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {doc.is_sample
                                ? isBn
                                  ? 'নমুনা / অযাচাইকৃত'
                                  : 'Sample · Unverified'
                                : isBn
                                ? 'যাচাই অপেক্ষমাণ'
                                : 'Unverified'}
                            </span>
                          )}
                        </div>

                        <h2 className="mt-1.5 text-base font-bold text-slate-900">
                          {isBn ? doc.full_name_bn : doc.full_name_en}
                        </h2>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{isBn ? doc.primary_facility_bn : doc.primary_facility_en}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleSave(doc);
                        }}
                        aria-label={isSaved ? 'Remove saved doctor' : 'Save doctor'}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          isSaved
                            ? 'border-[#006A4E] bg-[#006A4E]/10 text-[#006A4E]'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        <span>{isSaved ? (isBn ? 'সংরক্ষিত' : 'Saved') : isBn ? 'সংরক্ষণ' : 'Save'}</span>
                      </button>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                      {isBn ? doc.consultation_info_bn : doc.consultation_info_en}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums">
                        {doc.experience_years !== null && (
                          <span>
                            {isBn
                              ? `অভিজ্ঞতা (নমুনা): ${doc.experience_years} বছর`
                              : `Sample exp: ${doc.experience_years} yrs`}
                          </span>
                        )}
                        {doc.telemedicine_ready && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="inline-flex items-center gap-1 text-slate-700">
                              <Video className="h-3.5 w-3.5 text-[#06B6D4]" />
                              {isBn ? 'টেলিমেডিসিন প্রাক-অনুরোধ' : 'Telemedicine Pre-Visit'}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDoctorId(doc.id);
                            setDrawerDoctor(doc);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#006A4E] hover:text-[#006A4E]"
                        >
                          <span>{isBn ? 'বিস্তারিত প্রোফাইল' : 'Full Profile'}</span>
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <Link
                          to={`/modules/digital-doctor-khana/appointments?doctor=${encodeURIComponent(
                            doc.id,
                          )}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span>{isBn ? 'অ্যাপয়েন্টমেন্ট অনুরোধ' : 'Request Appointment'}</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Right Detail Panel */}
            <aside className="lg:col-span-5">
              {selectedDoctor && (
                <div className="sticky top-32 rounded-lg border border-slate-200 bg-white p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#006A4E]">
                        {isBn ? selectedDoctor.specialty_bn : selectedDoctor.specialty_en}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        {isBn ? selectedDoctor.full_name_bn : selectedDoctor.full_name_en}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {isBn ? selectedDoctor.full_name_en : selectedDoctor.full_name_bn}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDrawerDoctor(selectedDoctor)}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#006A4E] hover:bg-slate-50"
                      >
                        <span>{isBn ? 'বিস্তারিত' : 'Expand'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setReportTarget({
                            id: selectedDoctor.id,
                            title: `[Doctor] ${selectedDoctor.full_name_en}`,
                          })
                        }
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span>{isBn ? 'রিপোর্ট' : 'Report'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Verification & Credentials Guardrail */}
                  <div
                    className={`mt-4 rounded-md border p-3.5 text-xs leading-relaxed ${
                      selectedDoctor.verification_status === 'verified'
                        ? 'border-[#006A4E]/30 bg-[#006A4E]/5 text-slate-800'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    {selectedDoctor.verification_status === 'verified' ? (
                      <>
                        <p className="flex items-center gap-1.5 font-semibold text-[#006A4E]">
                          <ShieldCheck className="h-4 w-4" />
                          {isBn ? 'যাচাইকৃত চিকিৎসক প্রোফাইল' : 'Verified Clinician Profile'}
                        </p>
                        <p className="mt-1 text-slate-700">
                          {selectedDoctor.qualifications_summary ||
                            (isBn
                              ? 'অ্যাডমিন টিম কর্তৃক সনদ পর্যালোচিত।'
                              : 'Credentials reviewed by healthcare verification admins.')}
                        </p>
                        {selectedDoctor.credentials &&
                          selectedDoctor.credentials.filter((c) => c.is_verified).length > 0 && (
                            <ul className="mt-2 space-y-1 border-t border-[#006A4E]/15 pt-2">
                              {selectedDoctor.credentials
                                .filter((c) => c.is_verified)
                                .map((cred) => (
                                  <li key={cred.id} className="text-slate-700">
                                    {cred.degree_title} — {cred.institution} ({cred.registration_body})
                                  </li>
                                ))}
                            </ul>
                          )}
                      </>
                    ) : (
                      <>
                        <p className="flex items-center gap-1.5 font-semibold">
                          <ShieldAlert className="h-4 w-4" />
                          {isBn
                            ? 'সনদ এখনও যাচাই করা হয়নি (নমুনা প্রোফাইল)'
                            : 'Credentials Not Yet Verified (Sample Profile)'}
                        </p>
                        <p className="mt-1">
                          {isBn
                            ? 'স্বাস্থ্যসেবা নিরাপত্তার স্বার্থে কোনো অযাচাইকৃত ডিগ্রি, বিএমডিসি নম্বর বা রিভিউ এখানে নিশ্চিত হিসেবে দেখানো হয় না। অনুমোদিত অ্যাডমিন যাচাই সম্পন্ন হলে কেবল তখনই যাচাইকৃত সনদ প্রদর্শিত হবে।'
                            : 'For patient safety, unverified degrees, BMDC numbers, or patient reviews are not displayed as confirmed. Verified credentials appear only after admin review.'}
                        </p>
                      </>
                    )}
                  </div>

                  <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
                    <div className="flex items-start gap-2.5">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <dt className="font-semibold text-slate-900">
                          {isBn ? 'হাসপাতাল / চেম্বার (নমুনা)' : 'Hospital / Clinic Affiliation'}
                        </dt>
                        <dd className="mt-0.5 text-slate-600">
                          {isBn
                            ? selectedDoctor.primary_facility_bn
                            : selectedDoctor.primary_facility_en}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <dt className="font-semibold text-slate-900">
                          {isBn ? 'অবস্থান' : 'Location'}
                        </dt>
                        <dd className="mt-0.5 text-slate-600">
                          {isBn ? selectedDoctor.address_bn : selectedDoctor.address_en} ·{' '}
                          {selectedDoctor.district}, {selectedDoctor.division}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <dt className="font-semibold text-slate-900">
                          {isBn ? 'যোগাযোগের তথ্য' : 'Contact Information'}
                        </dt>
                        <dd className="mt-0.5 text-slate-600">
                          {selectedDoctor.contact_phone}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <dt className="font-semibold text-slate-900">
                          {isBn ? 'পরামর্শ ও সময়সূচি তথ্য' : 'Consultation Information'}
                        </dt>
                        <dd className="mt-0.5 text-slate-600">
                          {isBn
                            ? selectedDoctor.consultation_info_bn
                            : selectedDoctor.consultation_info_en}
                        </dd>
                      </div>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
                    <Link
                      to={`/modules/digital-doctor-khana/appointments?doctor=${encodeURIComponent(
                        selectedDoctor.id,
                      )}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#006A4E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                    >
                      <CalendarPlus className="h-4 w-4" />
                      <span>
                        {isBn ? 'অ্যাপয়েন্টমেন্ট অনুরোধ পাঠান' : 'Request In-Person Appointment'}
                      </span>
                    </Link>

                    {selectedDoctor.telemedicine_ready && (
                      <Link
                        to={`/modules/digital-doctor-khana/appointments?doctor=${encodeURIComponent(
                          selectedDoctor.id,
                        )}&mode=telemedicine_request`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        <Video className="h-4 w-4 text-[#06B6D4]" />
                        <span>
                          {isBn
                            ? 'টেলিমেডিসিন প্রাক-অনুরোধ (ভিডিও এখনও সক্রিয় নয়)'
                            : 'Telemedicine Pre-Visit Request'}
                        </span>
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </section>

      <DetailDrawer
        open={Boolean(drawerDoctor)}
        onClose={() => setDrawerDoctor(null)}
        kicker={
          drawerDoctor
            ? `${isBn ? drawerDoctor.specialty_bn : drawerDoctor.specialty_en} · ${drawerDoctor.district}, ${drawerDoctor.division}`
            : undefined
        }
        title={
          drawerDoctor
            ? isBn
              ? drawerDoctor.full_name_bn
              : drawerDoctor.full_name_en
            : ''
        }
        subtitle={
          drawerDoctor
            ? isBn
              ? drawerDoctor.full_name_en
              : drawerDoctor.full_name_bn
            : undefined
        }
        footer={
          drawerDoctor ? (
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link
                to={`/modules/digital-doctor-khana/appointments?doctor=${encodeURIComponent(
                  drawerDoctor.id,
                )}`}
                onClick={() => setDrawerDoctor(null)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#006A4E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#00553e]"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isBn ? 'অ্যাপয়েন্টমেন্ট অনুরোধ পাঠান' : 'Request Appointment'}
                </span>
              </Link>
              {drawerDoctor.telemedicine_ready && (
                <Link
                  to={`/modules/digital-doctor-khana/appointments?doctor=${encodeURIComponent(
                    drawerDoctor.id,
                  )}&mode=telemedicine_request`}
                  onClick={() => setDrawerDoctor(null)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Video className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
                  <span>{isBn ? 'টেলিমেডিসিন অনুরোধ' : 'Telemedicine Pre-Visit'}</span>
                </Link>
              )}
            </div>
          ) : undefined
        }
      >
        {drawerDoctor && (
          <div className="space-y-5">
            {/* Save & Report Action Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleSave(drawerDoctor)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  savedIds.has(drawerDoctor.id)
                    ? 'border-[#006A4E] bg-[#006A4E]/10 text-[#006A4E]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {savedIds.has(drawerDoctor.id) ? (
                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {savedIds.has(drawerDoctor.id)
                    ? isBn
                      ? 'সংরক্ষিত চিকিৎসক'
                      : 'Saved Doctor'
                    : isBn
                    ? 'তালিকায় সংরক্ষণ করুন'
                    : 'Save Doctor'}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setReportTarget({
                    id: drawerDoctor.id,
                    title: `[Doctor] ${drawerDoctor.full_name_en}`,
                  })
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'ভুল তথ্য রিপোর্ট করুন' : 'Report Listing'}</span>
              </button>
            </div>

            {/* Verification Guardrail */}
            <div
              className={`rounded-lg border p-4 text-xs leading-relaxed ${
                drawerDoctor.verification_status === 'verified'
                  ? 'border-[#006A4E]/30 bg-[#006A4E]/5 text-slate-800'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              {drawerDoctor.verification_status === 'verified' ? (
                <>
                  <p className="flex items-center gap-1.5 font-semibold text-[#006A4E]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    {isBn ? 'যাচাইকৃত চিকিৎসক প্রোফাইল' : 'Verified Clinician Profile'}
                  </p>
                  <p className="mt-1.5 text-slate-700">
                    {drawerDoctor.qualifications_summary ||
                      (isBn
                        ? 'অ্যাডমিন টিম কর্তৃক সনদ পর্যালোচিত।'
                        : 'Credentials reviewed by healthcare verification admins.')}
                  </p>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-1.5 font-semibold">
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {isBn
                      ? 'নমুনা ও অযাচাইকৃত প্রোফাইল — সনদ নিশ্চিত নয়'
                      : 'Sample / Unverified Profile — Credentials Pending Review'}
                  </p>
                  <p className="mt-1.5">
                    {isBn
                      ? 'রোগীর নিরাপত্তার জন্য কোনো অযাচাইকৃত ডিগ্রি, বিএমডিসি নম্বর বা ভিজিটিং ফি নিশ্চিত হিসেবে দেখানো হয় না। সাক্ষাতের আগে হাসপাতাল বা চেম্বারের সাথে সরাসরি সময়সূচি নিশ্চিত করুন।'
                      : 'For patient safety, unverified degrees, BMDC registrations, and consultation fees are not shown as confirmed. Please confirm clinic schedules directly before visiting.'}
                  </p>
                </>
              )}
            </div>

            {/* Structured Profile Metadata */}
            <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white text-xs">
              <div className="p-4">
                <dt className="font-semibold text-slate-900">
                  {isBn ? 'হাসপাতাল / চেম্বার (নমুনা)' : 'Primary Chamber / Hospital (Sample)'}
                </dt>
                <dd className="mt-1 text-slate-700">
                  {isBn ? drawerDoctor.primary_facility_bn : drawerDoctor.primary_facility_en}
                </dd>
              </div>
              <div className="p-4">
                <dt className="font-semibold text-slate-900">
                  {isBn ? 'ঠিকানা ও অবস্থান' : 'Address & Location'}
                </dt>
                <dd className="mt-1 text-slate-700">
                  {isBn ? drawerDoctor.address_bn : drawerDoctor.address_en} ·{' '}
                  {drawerDoctor.district}, {drawerDoctor.division}
                </dd>
              </div>
              <div className="p-4">
                <dt className="font-semibold text-slate-900">
                  {isBn ? 'পরামর্শ ও ভিজিটিং সময়সূচি (নমুনা)' : 'Consultation & Visiting Hours (Illustrative)'}
                </dt>
                <dd className="mt-1 leading-relaxed text-slate-700">
                  {isBn ? drawerDoctor.consultation_info_bn : drawerDoctor.consultation_info_en}
                </dd>
              </div>
              <div className="p-4">
                <dt className="font-semibold text-slate-900">
                  {isBn ? 'যোগাযোগ ও অভিজ্ঞতা' : 'Contact & Experience'}
                </dt>
                <dd className="mt-1 space-y-1 text-slate-700 tabular-nums">
                  <p>{drawerDoctor.contact_phone}</p>
                  {drawerDoctor.experience_years !== null && (
                    <p className="text-slate-500">
                      {isBn
                        ? `অভিজ্ঞতা (নমুনা): ${drawerDoctor.experience_years} বছর`
                        : `Illustrative experience: ${drawerDoctor.experience_years} years`}
                    </p>
                  )}
                </dd>
              </div>
            </dl>

            {/* Emergency Disclaimer */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-600">
              {isBn
                ? 'জরুরি স্বাস্থ্য সমস্যায় অ্যাপয়েন্টমেন্টের অপেক্ষা করবেন না — সরাসরি ৯৯৯ (জাতীয় জরুরি সেবা) বা ১৬২৬৩ (স্বাস্থ্য বাতায়ন)-এ কল করুন অথবা নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।'
                : 'For medical emergencies, do not wait for an appointment — call 999 (National Emergency) or 16263 (Shastho Batayon) immediately or go to the nearest hospital emergency department.'}
            </div>
          </div>
        )}
      </DetailDrawer>

      {reportTarget && (
        <ReportContentModal
          open={Boolean(reportTarget)}
          onClose={() => setReportTarget(null)}
          targetType="local_service"
          targetId={reportTarget.id}
          targetTitle={reportTarget.title}
        />
      )}
    </DoctorKhanaShell>
  );
}
