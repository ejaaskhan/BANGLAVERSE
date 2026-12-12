import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarCheck,
  Clock,
  Info,
  PhoneCall,
  Stethoscope,
  Video,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell'; import { SampleDataNotice } from '../../components/SampleDataNotice';
import {
  cancelUserAppointment,
  createAppointmentRequest,
  fetchDoctorsDirectory,
  fetchUserAppointments,
} from '../../lib/doctorKhanaRepo';
import type {
  AppointmentRecord,
  AppointmentStatus,
  ConsultationMode,
  DoctorRecord,
} from '../../types/doctorKhana';

const TIME_SLOTS = [
  { key: '09:00-12:00', bn: 'সকাল (০৯:০০ – ১২:০০)', en: 'Morning (09:00 – 12:00)' },
  { key: '14:00-17:00', bn: 'দুপুর/বিকাল (১৪:০০ – ১৭:০০)', en: 'Afternoon (14:00 – 17:00)' },
  { key: '18:00-21:00', bn: 'সন্ধ্যা (১৮:০০ – ২১:০০)', en: 'Evening (18:00 – 21:00)' },
];

function getTodayIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function DoctorKhanaAppointmentsPage() {
  const { language } = useLanguage();
  const { user, profile } = useAuth();
  const isBn = language === 'bn';
  const [searchParams] = useSearchParams();

  const effectiveUserId = user?.id || 'local-preview-patient';

  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedDoctorId, setSelectedDoctorId] = useState(searchParams.get('doctor') || '');
  const [consultationMode, setConsultationMode] = useState<ConsultationMode>(
    searchParams.get('mode') === 'telemedicine_request' ? 'telemedicine_request' : 'in_person',
  );
  const [preferredDate, setPreferredDate] = useState(getTodayIso());
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0].key);
  const [patientName, setPatientName] = useState(profile?.full_name || '');
  const [patientPhone, setPatientPhone] = useState(profile?.phone || '');
  const [visitReason, setVisitReason] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchDoctorsDirectory(), fetchUserAppointments(effectiveUserId)]).then(
      ([docRes, apptRes]) => {
        if (!active) return;
        setDoctors(docRes.doctors);
        setAppointments(apptRes);
        const paramDoc = searchParams.get('doctor');
        if (paramDoc && docRes.doctors.some((d) => d.id === paramDoc)) {
          setSelectedDoctorId(paramDoc);
        } else if (docRes.doctors.length > 0 && !selectedDoctorId) {
          setSelectedDoctorId(docRes.doctors[0].id);
        }
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [effectiveUserId, searchParams]);

  useEffect(() => {
    if (profile?.full_name && !patientName) setPatientName(profile.full_name);
    if (profile?.phone && !patientPhone) setPatientPhone(profile.phone);
  }, [profile]);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) || doctors[0] || null,
    [doctors, selectedDoctorId],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!selectedDoctor) {
      setFeedback({
        type: 'error',
        text: isBn ? 'অনুগ্রহ করে একজন চিকিৎসক নির্বাচন করুন।' : 'Please select a doctor.',
      });
      return;
    }

    if (!patientName.trim() || !patientPhone.trim() || !preferredDate) {
      setFeedback({
        type: 'error',
        text: isBn
          ? 'রোগীর নাম, ফোন নম্বর এবং পছন্দের তারিখ প্রদান করুন।'
          : 'Please enter patient name, contact phone, and preferred date.',
      });
      return;
    }

    setSubmitting(true);
    const result = await createAppointmentRequest({
      userId: user?.id,
      doctor: selectedDoctor,
      consultationMode,
      preferredDate,
      preferredTimeSlot,
      patientName,
      patientPhone,
      visitReason,
    });
    setSubmitting(false);

    if (result.error || !result.appointment) {
      setFeedback({
        type: 'error',
        text:
          result.error ||
          (isBn ? 'অনুরোধ সংরক্ষণ করা যায়নি।' : 'Could not submit appointment request.'),
      });
      return;
    }

    setAppointments((prev) => [result.appointment!, ...prev]);
    setVisitReason('');
    setFeedback({
      type: 'success',
      text: isBn
        ? 'আপনার অ্যাপয়েন্টমেন্ট অনুরোধ গৃহীত হয়েছে এবং বর্তমানে "প্রদানকারীর নিশ্চিতকরণ অপেক্ষমাণ" অবস্থায় রয়েছে। হাসপাতাল বা চিকিৎসক নিশ্চিত না করা পর্যন্ত এটি চূড়ান্ত বুকিং নয়।'
        : 'Your appointment request has been submitted with status "Pending Provider Confirmation". It is NOT a confirmed booking until the provider or authorized coordinator confirms it.',
    });
  };

  const handleConfirmCancel = async (appointmentId: string) => {
    const res = await cancelUserAppointment(
      appointmentId,
      cancelReason || (isBn ? 'রোগী কর্তৃক বাতিল' : 'Cancelled by patient'),
      user?.id,
    );
    if (res.ok) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === appointmentId
            ? {
                ...a,
                status: 'cancelled',
                cancellation_reason: cancelReason || 'Cancelled by patient',
              }
            : a,
        ),
      );
      setCancellingId(null);
      setCancelReason('');
    }
  };

  const statusLabel = (status: AppointmentStatus) => {
    switch (status) {
      case 'pending_confirmation':
        return {
          text: isBn ? 'নিশ্চিতকরণ অপেক্ষমাণ' : 'Pending Provider Confirmation',
          tone: 'text-amber-800 bg-amber-50 border-amber-200',
        };
      case 'confirmed':
        return {
          text: isBn ? 'প্রদানকারী কর্তৃক নিশ্চিত' : 'Confirmed by Provider',
          tone: 'text-[#006A4E] bg-[#006A4E]/10 border-[#006A4E]/30',
        };
      case 'rescheduled':
        return {
          text: isBn ? 'পুনর্নির্ধারিত' : 'Rescheduled',
          tone: 'text-sky-800 bg-sky-50 border-sky-200',
        };
      case 'cancelled':
        return {
          text: isBn ? 'বাতিলকৃত' : 'Cancelled',
          tone: 'text-slate-600 bg-slate-100 border-slate-200',
        };
      case 'completed':
        return {
          text: isBn ? 'সম্পন্ন' : 'Completed',
          tone: 'text-slate-800 bg-slate-100 border-slate-300',
        };
    }
  };

  return (
    <DoctorKhanaShell> <SampleDataNotice source="sample" />
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#006A4E]">
            {isBn ? 'অ্যাপয়েন্টমেন্ট অনুরোধ ব্যবস্থা' : 'APPOINTMENT REQUEST SYSTEM'}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {isBn
              ? 'অ্যাপয়েন্টমেন্ট অনুরোধ করুন ও অবস্থা দেখুন'
              : 'Request & Track Healthcare Appointments'}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            {isBn
              ? 'সকল অনুরোধ প্রাথমিকভাবে "নিশ্চিতকরণ অপেক্ষমাণ" অবস্থায় থাকে। চিকিৎসক বা অনুমোদিত সমন্বয়কারী নিশ্চিত করলে আপনি এখানে এবং আপনার ড্যাশবোর্ডে আপডেট দেখতে পাবেন।'
              : 'Every request starts as "Pending Provider Confirmation". A booking is confirmed only after the provider or authorized coordinator explicitly confirms it.'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Emergency safety callout */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#F42A41]/30 bg-[#F42A41]/5 px-4 py-3 text-xs text-slate-800">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F42A41]" />
            <p className="leading-relaxed">
              <strong className="text-slate-900">
                {isBn ? 'জরুরি অবস্থার জন্য নয়:' : 'Not for medical emergencies:'}
              </strong>{' '}
              {isBn
                ? 'তীব্র বুক ব্যথা, শ্বাসকষ্ট, স্ট্রোক বা রক্তক্ষরণের মতো জরুরি লক্ষণ থাকলে অনলাইন অ্যাপয়েন্টমেন্টের জন্য অপেক্ষা করবেন না — ৯৯৯ নম্বরে কল করুন বা নিকটতম হাসপাতালের জরুরি বিভাগে যান।'
                : 'Do not wait for an online appointment during life-threatening symptoms. Call 999 or go immediately to the nearest hospital emergency department.'}
            </p>
          </div>
          <Link
            to="/modules/digital-doctor-khana/emergency"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#F42A41] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#d92036]"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>{isBn ? 'জরুরি সহায়তা (৯৯৯)' : 'Emergency Info (999)'}</span>
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Request Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="rounded-lg border border-slate-200 bg-white p-6"
            >
              <h2 className="text-base font-bold text-slate-900">
                {isBn ? 'নতুন অ্যাপয়েন্টমেন্ট অনুরোধ ফর্ম' : 'New Appointment Request'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {isBn
                  ? 'অনুরোধ পাঠালে এটি তাৎক্ষণিকভাবে নিশ্চিত বুকিং হিসেবে গণ্য হবে না।'
                  : 'Submitting this form creates a pending request — not an instant confirmed slot.'}
              </p>

              {feedback && (
                <div
                  className={`mt-4 rounded-md border p-3.5 text-xs leading-relaxed ${
                    feedback.type === 'success'
                      ? 'border-[#006A4E]/30 bg-[#006A4E]/5 text-slate-800'
                      : 'border-[#F42A41]/30 bg-[#F42A41]/5 text-[#991b1b]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {isBn ? 'চিকিৎসক নির্বাচন করুন' : 'Select Doctor'}
                  </label>
                  <select
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                  >
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {isBn ? doc.full_name_bn : doc.full_name_en} —{' '}
                        {isBn ? doc.specialty_bn : doc.specialty_en} ({doc.division})
                        {doc.is_sample ? (isBn ? ' [নমুনা]' : ' [Sample]') : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {isBn ? 'পরামর্শের ধরন' : 'Consultation Mode'}
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setConsultationMode('in_person')}
                      className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        consultationMode === 'in_person'
                          ? 'border-[#006A4E] bg-[#006A4E]/10 text-[#006A4E]'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Stethoscope className="h-4 w-4" />
                      <span>{isBn ? 'সরাসরি চেম্বার' : 'In-Person Visit'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsultationMode('telemedicine_request')}
                      className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        consultationMode === 'telemedicine_request'
                          ? 'border-[#006A4E] bg-[#006A4E]/10 text-[#006A4E]'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Video className="h-4 w-4" />
                      <span>{isBn ? 'টেলিমেডিসিন প্রাক-অনুরোধ' : 'Telemedicine Pre-Visit'}</span>
                    </button>
                  </div>
                  {consultationMode === 'telemedicine_request' && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-md border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-600">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#06B6D4]" />
                      <span>
                        {isBn
                          ? 'লাইভ ভিডিও কলিং এখনও কনফিগার করা হয়নি। এটি কেবল একটি টেলিমেডিসিন প্রাক-অনুরোধ সংরক্ষণ করবে।'
                          : 'Live video consultation is not connected yet. This records a pre-visit request for future provider coordination.'}
                      </span>
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'পছন্দের তারিখ' : 'Preferred Date'}
                    </label>
                    <input
                      type="date"
                      min={getTodayIso()}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      required
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#006A4E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'পছন্দের সময়' : 'Preferred Time Window'}
                    </label>
                    <select
                      value={preferredTimeSlot}
                      onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot.key} value={slot.key}>
                          {isBn ? slot.bn : slot.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'রোগীর নাম' : 'Patient Full Name'}
                    </label>
                    <input
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      required
                      placeholder={isBn ? 'পূর্ণ নাম লিখুন' : 'Enter full name'}
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {isBn ? 'যোগাযোগের মোবাইল নম্বর' : 'Contact Phone Number'}
                    </label>
                    <input
                      type="tel"
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      required
                      placeholder="+880 1XXX-XXXXXX"
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#006A4E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {isBn ? 'ভিজিটের সংক্ষিপ্ত উদ্দেশ্য (ঐচ্ছিক)' : 'Brief Visit Note (Optional)'}
                  </label>
                  <textarea
                    rows={3}
                    value={visitReason}
                    onChange={(e) => setVisitReason(e.target.value)}
                    placeholder={
                      isBn
                        ? 'যেমন: নিয়মিত চেকআপ বা ফলো-আপ পরামর্শ (এই ফর্ম কোনো রোগ নির্ণয় বা ওষুধের পরামর্শ দেয় না)'
                        : 'e.g., Routine check-up or follow-up consultation (this form does not diagnose or prescribe)'
                    }
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || loading}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#006A4E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#00553e] disabled:opacity-60"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>
                  {submitting
                    ? isBn
                      ? 'অনুরোধ জমা হচ্ছে...'
                      : 'Submitting Request...'
                    : isBn
                    ? 'অ্যাপয়েন্টমেন্ট অনুরোধ পাঠান'
                    : 'Submit Appointment Request'}
                </span>
              </button>
            </form>
          </div>

          {/* Appointment History & Status */}
          <div className="lg:col-span-6">
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {isBn ? 'আমার অ্যাপয়েন্টমেন্ট অনুরোধসমূহ' : 'My Appointment Requests'}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {isBn
                      ? 'নিশ্চিতকরণ বিজ্ঞপ্তি ও বাতিলকরণ নিয়ন্ত্রণ'
                      : 'Track provider confirmation status or cancel pending requests'}
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  {appointments.length} {isBn ? 'টি' : 'total'}
                </span>
              </div>

              {!user && (
                <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                  {isBn
                    ? 'অ্যাকাউন্টে লগইন করলে আপনার ব্যক্তিগত স্বাস্থ্য অনুরোধগুলো নিরাপদে আপনার প্রোফাইলে সংরক্ষিত থাকবে।'
                    : 'Sign in to sync your appointment requests privately to your BANGLAVERSE health account.'}{' '}
                  <Link to="/login" className="font-semibold text-[#006A4E] hover:underline">
                    {isBn ? 'লগইন করুন' : 'Sign in'}
                  </Link>
                </div>
              )}

              {appointments.length === 0 ? (
                <div className="mt-6 rounded-md border border-dashed border-slate-200 p-8 text-center">
                  <Clock className="mx-auto h-7 w-7 text-slate-400" />
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    {isBn ? 'এখনও কোনো অ্যাপয়েন্টমেন্ট অনুরোধ নেই' : 'No appointment requests yet'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {isBn
                      ? 'বাম পাশের ফর্ম ব্যবহার করে আপনার প্রথম অ্যাপয়েন্টমেন্ট অনুরোধ জমা দিন।'
                      : 'Use the form on the left to submit your first appointment request.'}
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {appointments.map((appt) => {
                    const badge = statusLabel(appt.status);
                    const canCancel =
                      appt.status === 'pending_confirmation' ||
                      appt.status === 'confirmed' ||
                      appt.status === 'rescheduled';

                    return (
                      <div
                        key={appt.id}
                        className="rounded-md border border-slate-200 bg-slate-50/50 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">
                              {appt.doctor_name_snapshot}
                            </h3>
                            <p className="text-xs text-slate-600">
                              {appt.specialty_snapshot} · {appt.facility_snapshot}
                            </p>
                          </div>
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${badge.tone}`}
                          >
                            {badge.text}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
                          <span>
                            {isBn ? 'তারিখ:' : 'Date:'} <strong>{appt.preferred_date}</strong>
                          </span>
                          <span className="text-slate-300">·</span>
                          <span>
                            {isBn ? 'সময়:' : 'Slot:'} <strong>{appt.preferred_time_slot}</strong>
                          </span>
                          <span className="text-slate-300">·</span>
                          <span>
                            {appt.consultation_mode === 'telemedicine_request'
                              ? isBn
                                ? 'টেলিমেডিসিন প্রাক-অনুরোধ'
                                : 'Telemedicine Pre-Visit'
                              : isBn
                              ? 'সরাসরি চেম্বার'
                              : 'In-Person'}
                          </span>
                        </div>

                        {appt.provider_note && (
                          <div className="mt-2.5 rounded border border-[#006A4E]/20 bg-[#006A4E]/5 p-2.5 text-xs text-slate-700">
                            <strong className="text-[#006A4E]">
                              {isBn ? 'প্রদানকারীর বার্তা:' : 'Provider Note:'}
                            </strong>{' '}
                            {appt.provider_note}
                          </div>
                        )}

                        {appt.status === 'cancelled' && appt.cancellation_reason && (
                          <p className="mt-2 text-xs text-slate-500">
                            {isBn ? 'বাতিলের কারণ:' : 'Cancellation reason:'}{' '}
                            {appt.cancellation_reason}
                          </p>
                        )}

                        {canCancel && (
                          <div className="mt-3 border-t border-slate-200 pt-3">
                            {cancellingId === appt.id ? (
                              <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                  type="text"
                                  value={cancelReason}
                                  onChange={(e) => setCancelReason(e.target.value)}
                                  placeholder={
                                    isBn ? 'বাতিলের কারণ (ঐচ্ছিক)' : 'Reason for cancellation'
                                  }
                                  className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-[#006A4E] focus:outline-none"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmCancel(appt.id)}
                                    className="rounded-md bg-[#F42A41] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#d92036]"
                                  >
                                    {isBn ? 'নিশ্চিত বাতিল' : 'Confirm Cancel'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCancellingId(null);
                                      setCancelReason('');
                                    }}
                                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                  >
                                    {isBn ? 'ফিরে যান' : 'Keep'}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setCancellingId(appt.id)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F42A41] hover:underline"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span>{isBn ? 'অনুরোধ বাতিল করুন' : 'Cancel Request'}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </DoctorKhanaShell>
  );
}
