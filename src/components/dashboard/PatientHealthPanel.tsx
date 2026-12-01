import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  CalendarCheck,
  CalendarPlus,
  Lock,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { BANGLADESH_DIVISIONS, EMPTY_PATIENT_PROFILE } from '../../data/doctorKhanaData';
import {
  cancelUserAppointment,
  fetchPatientProfile,
  fetchUserAppointments,
  loadLocalSavedDoctors,
  savePatientProfile,
} from '../../lib/doctorKhanaRepo';
import type {
  AppointmentRecord,
  PatientProfileRecord,
  SavedDoctorRecord,
} from '../../types/doctorKhana';

type PatientTab = 'profile' | 'appointments' | 'saved' | 'notifications';

const BLOOD_GROUPS: Array<PatientProfileRecord['blood_group']> = [
  '',
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];

export function PatientHealthPanel() {
  const { language } = useLanguage();
  const { user, profile } = useAuth();
  const isBn = language === 'bn';

  const [activeTab, setActiveTab] = useState<PatientTab>('profile');
  const [healthProfile, setHealthProfile] = useState<PatientProfileRecord>(EMPTY_PATIENT_PROFILE);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [savedDoctors, setSavedDoctors] = useState<SavedDoctorRecord[]>(() =>
    loadLocalSavedDoctors(),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    if (!user) {
      setLoading(false);
      return;
    }

    Promise.all([fetchPatientProfile(user.id), fetchUserAppointments(user.id)]).then(
      ([prof, appts]) => {
        if (!active) return;
        setHealthProfile({
          ...prof,
          full_name: prof.full_name || profile?.full_name || '',
          phone: prof.phone || profile?.phone || '',
        });
        setAppointments(appts);
        setSavedDoctors(loadLocalSavedDoctors());
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [user, profile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaveMessage(null);

    const res = await savePatientProfile(healthProfile, user.id);
    setSaving(false);

    if (res.error) {
      setSaveMessage({ type: 'err', text: res.error });
    } else {
      setSaveMessage({
        type: 'ok',
        text: res.persistedToSupabase
          ? isBn
            ? 'আপনার ব্যক্তিগত স্বাস্থ্য প্রোফাইল নিরাপদে সংরক্ষিত হয়েছে।'
            : 'Your private patient health profile has been saved securely.'
          : isBn
          ? 'প্রোফাইল এই ব্রাউজারে ব্যক্তিগতভাবে সংরক্ষিত হয়েছে (Supabase কনফিগার হলে ক্লাউডে সিঙ্ক হবে)।'
          : 'Saved locally for your account preview (syncs to Supabase RLS storage once configured).',
      });
    }
  };

  const handleCancelAppointment = async (id: string) => {
    if (!user) return;
    const res = await cancelUserAppointment(id, 'Cancelled from Patient Hub', user.id);
    if (res.ok) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a)),
      );
    }
  };

  const handleRemoveSavedDoctor = (doctorRefId: string) => {
    const next = savedDoctors.filter((d) => d.doctor_ref_id !== doctorRefId);
    setSavedDoctors(next);
    try {
      window.localStorage.setItem('banglaverse_ddk_saved_doctors', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  // Strict privacy guard — never display sensitive health panels without authentication
  if (!user) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[#006A4E]">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          {isBn
            ? 'ব্যক্তিগত স্বাস্থ্য তথ্যের জন্য লগইন প্রয়োজন'
            : 'Sign In Required for Private Patient Health Records'}
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-600">
          {isBn
            ? 'রোগীর ব্যক্তিগত তথ্য, অ্যাপয়েন্টমেন্ট ইতিহাস এবং সংরক্ষিত চিকিৎসকদের তালিকা কখনোই সর্বজনীনভাবে দেখানো হয় না। আপনার ব্যক্তিগত হেলথ হাব দেখতে লগইন করুন।'
            : 'Sensitive health profiles, appointment histories, and saved clinicians are strictly access-restricted and never exposed publicly. Sign in to access your private Patient Hub.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/login"
            className="rounded-md bg-[#006A4E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#00553e]"
          >
            {isBn ? 'লগইন করুন' : 'Sign In'}
          </Link>
          <Link
            to="/register"
            className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            {isBn ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create Account'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Privacy Guarantee Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#006A4E]/25 bg-[#006A4E]/5 px-4 py-3 text-xs text-slate-800">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#006A4E]" />
          <span>
            {isBn
              ? 'ব্যক্তিগত ও সুরক্ষিত: এই স্বাস্থ্য প্রোফাইল ও অ্যাপয়েন্টমেন্ট রেকর্ড কেবল আপনার অ্যাকাউন্টে সীমাবদ্ধ।'
              : 'Private & Access-Restricted: Your health profile and appointment records are scoped strictly to your authenticated account.'}
          </span>
        </div>
        <Link
          to="/modules/digital-doctor-khana/appointments"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00553e]"
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          <span>{isBn ? 'নতুন অ্যাপয়েন্টমেন্ট' : 'New Appointment'}</span>
        </Link>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'profile' as PatientTab,
            icon: UserCheck,
            bn: 'পেশেন্ট প্রোফাইল',
            en: 'Patient Profile',
          },
          {
            id: 'appointments' as PatientTab,
            icon: CalendarCheck,
            bn: `অ্যাপয়েন্টমেন্ট (${appointments.length})`,
            en: `Appointments (${appointments.length})`,
          },
          {
            id: 'saved' as PatientTab,
            icon: Bookmark,
            bn: `সংরক্ষিত ডাক্তার (${savedDoctors.length})`,
            en: `Saved Doctors (${savedDoctors.length})`,
          },
          {
            id: 'notifications' as PatientTab,
            icon: Bell,
            bn: 'স্বাস্থ্য বিজ্ঞপ্তি',
            en: 'Health Notifications',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#061428] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{isBn ? tab.bn : tab.en}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          {isBn ? 'স্বাস্থ্য তথ্য লোড হচ্ছে...' : 'Loading your private health hub...'}
        </div>
      ) : activeTab === 'profile' ? (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-lg border border-slate-200 bg-white p-6"
        >
          <h3 className="text-base font-bold text-slate-900">
            {isBn ? 'ব্যক্তিগত রোগীর স্বাস্থ্য প্রোফাইল' : 'Personal Patient Profile'}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {isBn
              ? 'জরুরি যোগাযোগ, রক্তের গ্রুপ এবং অ্যালার্জি নোট সংরক্ষণ করুন যাতে চিকিৎসকের সাথে পরামর্শের সময় কাজে লাগে।'
              : 'Keep your blood group, emergency contact, and allergy notes ready for clinical consultations.'}
          </p>

          {saveMessage && (
            <div
              className={`mt-4 rounded-md border p-3 text-xs ${
                saveMessage.type === 'ok'
                  ? 'border-[#006A4E]/30 bg-[#006A4E]/5 text-slate-800'
                  : 'border-[#F42A41]/30 bg-[#F42A41]/5 text-[#991b1b]'
              }`}
            >
              {saveMessage.text}
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'পূর্ণ নাম' : 'Full Name'}
              </label>
              <input
                type="text"
                value={healthProfile.full_name}
                onChange={(e) =>
                  setHealthProfile((p) => ({ ...p, full_name: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'ফোন নম্বর' : 'Phone Number'}
              </label>
              <input
                type="tel"
                value={healthProfile.phone}
                onChange={(e) => setHealthProfile((p) => ({ ...p, phone: e.target.value }))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}
              </label>
              <select
                value={healthProfile.blood_group}
                onChange={(e) =>
                  setHealthProfile((p) => ({
                    ...p,
                    blood_group: e.target.value as PatientProfileRecord['blood_group'],
                  }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#006A4E] focus:outline-none"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg || 'none'} value={bg}>
                    {bg || (isBn ? 'নির্বাচন করুন' : 'Select blood group')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'জন্ম সাল' : 'Birth Year'}
              </label>
              <input
                type="number"
                min={1900}
                max={new Date().getFullYear()}
                value={healthProfile.birth_year ?? ''}
                onChange={(e) =>
                  setHealthProfile((p) => ({
                    ...p,
                    birth_year: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                placeholder="e.g., 1995"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'বিভাগ' : 'Division'}
              </label>
              <select
                value={healthProfile.division}
                onChange={(e) => setHealthProfile((p) => ({ ...p, division: e.target.value }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#006A4E] focus:outline-none"
              >
                {BANGLADESH_DIVISIONS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {isBn ? d.bn : d.en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'জেলা' : 'District'}
              </label>
              <input
                type="text"
                value={healthProfile.district}
                onChange={(e) => setHealthProfile((p) => ({ ...p, district: e.target.value }))}
                placeholder={isBn ? 'যেমন: ঢাকা' : 'e.g., Dhaka'}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'জরুরি যোগাযোগকারীর নাম' : 'Emergency Contact Name'}
              </label>
              <input
                type="text"
                value={healthProfile.emergency_contact_name}
                onChange={(e) =>
                  setHealthProfile((p) => ({ ...p, emergency_contact_name: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'জরুরি যোগাযোগকারীর ফোন' : 'Emergency Contact Phone'}
              </label>
              <input
                type="tel"
                value={healthProfile.emergency_contact_phone}
                onChange={(e) =>
                  setHealthProfile((p) => ({ ...p, emergency_contact_phone: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {isBn ? 'অ্যালার্জি সংক্রান্ত নোট (ঐচ্ছিক)' : 'Known Allergies Note (Optional)'}
              </label>
              <textarea
                rows={2}
                value={healthProfile.allergies_note}
                onChange={(e) =>
                  setHealthProfile((p) => ({ ...p, allergies_note: e.target.value }))
                }
                placeholder={
                  isBn
                    ? 'ওষুধ বা খাবারে কোনো অ্যালার্জি থাকলে উল্লেখ করুন'
                    : 'List known drug or food allergies for your clinician'
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                {isBn
                  ? 'দীর্ঘমেয়াদি শারীরিক অবস্থা (ঐচ্ছিক)'
                  : 'Ongoing Conditions Note (Optional)'}
              </label>
              <textarea
                rows={2}
                value={healthProfile.chronic_conditions_note}
                onChange={(e) =>
                  setHealthProfile((p) => ({ ...p, chronic_conditions_note: e.target.value }))
                }
                placeholder={
                  isBn
                    ? 'যেমন: ডায়াবেটিস, উচ্চ রক্তচাপ, অ্যাজমা'
                    : 'e.g., Diabetes, Hypertension, Asthma'
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#006A4E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#00553e] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>
              {saving
                ? isBn
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : isBn
                ? 'ব্যক্তিগত প্রোফাইল সংরক্ষণ করুন'
                : 'Save Private Health Profile'}
            </span>
          </button>
        </form>
      ) : activeTab === 'appointments' ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-slate-900">
            {isBn ? 'অ্যাপয়েন্টমেন্ট ইতিহাস ও অবস্থা' : 'Appointment History & Status'}
          </h3>
          {appointments.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              {isBn
                ? 'কোনো অ্যাপয়েন্টমেন্ট অনুরোধ পাওয়া যায়নি।'
                : 'No appointment requests recorded yet.'}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {appt.doctor_name_snapshot}
                    </p>
                    <p className="text-xs text-slate-600 tabular-nums">
                      {appt.specialty_snapshot} · {appt.preferred_date} ({appt.preferred_time_slot})
                    </p>
                    {appt.provider_note && (
                      <p className="mt-1 text-xs text-[#006A4E]">{appt.provider_note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      {appt.status.replace('_', ' ')}
                    </span>
                    {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleCancelAppointment(appt.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#F42A41] hover:underline"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>{isBn ? 'বাতিল' : 'Cancel'}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'saved' ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-slate-900">
            {isBn ? 'সংরক্ষিত চিকিৎসক তালিকা' : 'Saved Doctors'}
          </h3>
          {savedDoctors.length === 0 ? (
            <div className="mt-4 text-xs text-slate-500">
              {isBn
                ? 'এখনও কোনো চিকিৎসক সংরক্ষণ করা হয়নি।'
                : 'No saved doctors yet.'}{' '}
              <Link
                to="/modules/digital-doctor-khana/doctors"
                className="font-semibold text-[#006A4E] hover:underline"
              >
                {isBn ? 'ডাক্তার ডিরেক্টরি দেখুন' : 'Browse Doctor Directory'}
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {savedDoctors.map((doc) => (
                <div
                  key={doc.doctor_ref_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {isBn ? doc.doctor_name_bn : doc.doctor_name_en}
                    </p>
                    <p className="text-xs text-slate-600">
                      {isBn ? doc.specialty_bn : doc.specialty_en} · {doc.facility_name} ({doc.division})
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/modules/digital-doctor-khana/appointments?doctor=${encodeURIComponent(
                        doc.doctor_ref_id,
                      )}`}
                      className="rounded-md bg-[#006A4E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00553e]"
                    >
                      {isBn ? 'অ্যাপয়েন্টমেন্ট' : 'Request Visit'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemoveSavedDoctor(doc.doctor_ref_id)}
                      aria-label="Remove saved doctor"
                      className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-[#F42A41]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="text-base font-bold text-slate-900">
            {isBn ? 'স্বাস্থ্যসেবা ও অ্যাপয়েন্টমেন্ট বিজ্ঞপ্তি' : 'Healthcare Notifications'}
          </h3>
          {appointments.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              {isBn
                ? 'কোনো নতুন স্বাস্থ্য বিজ্ঞপ্তি নেই।'
                : 'No healthcare notifications yet. Appointment confirmation updates appear here.'}
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {appointments.map((a) => (
                <li
                  key={a.id}
                  className="rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700"
                >
                  <p className="font-semibold text-slate-900">
                    {a.doctor_name_snapshot} —{' '}
                    <span className="text-[#006A4E]">{a.status.replace('_', ' ')}</span>
                  </p>
                  <p className="mt-1 text-slate-600 tabular-nums">
                    {isBn ? 'নির্ধারিত তারিখ:' : 'Requested date:'} {a.preferred_date} (
                    {a.preferred_time_slot})
                  </p>
                  {a.provider_note && (
                    <p className="mt-1 text-slate-700">{a.provider_note}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
