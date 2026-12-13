import { isSupabaseConfigured, supabase } from './supabase';
import {
  EMPTY_PATIENT_PROFILE,
  SAMPLE_DOCTORS,
  SAMPLE_FACILITIES,
  SAMPLE_HEALTH_ARTICLES,
} from '../data/doctorKhanaData';
import type {
  AppointmentRecord,
  AppointmentStatus,
  ConsultationMode,
  DoctorRecord,
  FacilityRecord,
  HealthArticleRecord,
  PatientProfileRecord,
  SavedDoctorRecord,
  VerificationStatus,
} from '../types/doctorKhana';

const LOCAL_APPOINTMENTS_KEY = 'banglaverse_ddk_appointments';
const LOCAL_SAVED_DOCTORS_KEY = 'banglaverse_ddk_saved_doctors';
const LOCAL_PATIENT_PROFILE_KEY = 'banglaverse_ddk_patient_profile';

export async function fetchDoctorsDirectory(): Promise<{
  doctors: DoctorRecord[];
  source: 'supabase' | 'sample';
}> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return { doctors: data as DoctorRecord[], source: 'supabase' };
    }
  }
  return { doctors: SAMPLE_DOCTORS, source: 'sample' };
}

export async function fetchFacilitiesDirectory(): Promise<{
  facilities: FacilityRecord[];
  source: 'supabase' | 'sample';
}> {
  if (isSupabaseConfigured && supabase) {
    const [hospRes, clinRes, diagRes, svcRes] = await Promise.all([
      supabase.from('health_facilities').select('*').eq('moderation_status', 'approved'),
      supabase.from('clinics').select('*').eq('is_published', true),
      supabase.from('diagnostic_centers').select('*').eq('is_published', true),
      supabase.from('healthcare_services').select('*').eq('is_published', true),
    ]);

    const combined: FacilityRecord[] = [];
    if (!hospRes.error && hospRes.data) {
      for (const h of hospRes.data) {
        combined.push({ ...(h as unknown as FacilityRecord), category: 'hospital', division: h.division ?? '', district: h.district ?? '', upazila: h.upazila ?? '', address_bn: h.address_bn ?? '', address_en: h.address_en ?? '', contact_phone: h.contact_phone ?? h.phone ?? '', emergency_capable: h.emergency_capable ?? h.is_24_7 ?? false, is_published: true, is_sample: h.is_sample ?? false });
      }
    }
    if (!clinRes.error && clinRes.data) {
      for (const c of clinRes.data) {
        combined.push({
          ...(c as unknown as FacilityRecord),
          category: 'clinic',
          emergency_capable: false,
        });
      }
    }
    if (!diagRes.error && diagRes.data) {
      for (const d of diagRes.data) {
        combined.push({
          ...(d as unknown as FacilityRecord),
          category: 'diagnostic_center',
          emergency_capable: false,
        });
      }
    }
    if (!svcRes.error && svcRes.data) {
      for (const s of svcRes.data) {
        const cat =
          s.service_category === 'blood_bank'
            ? 'blood_bank'
            : s.service_category === 'pharmacy'
            ? 'pharmacy'
            : 'clinic';
        combined.push({
          ...(s as unknown as FacilityRecord),
          category: cat,
          emergency_capable: s.service_category === 'blood_bank',
        });
      }
    }

    for (const f of combined) { const r = f as unknown as Record<string, unknown>; if (!Array.isArray(r.services_bn)) r.services_bn = r.services_bn ? [r.services_bn] : []; if (!Array.isArray(r.services_en)) r.services_en = r.services_en ? [r.services_en] : []; if (!r.division) r.division = r.district ?? ''; if (typeof r.latitude !== 'number') r.latitude = null; if (typeof r.longitude !== 'number') r.longitude = null; if (!r.verification_status) r.verification_status = 'unverified'; if (!r.operating_hours_bn) r.operating_hours_bn = r.opening_hours_bn ?? ''; if (!r.operating_hours_en) r.operating_hours_en = r.opening_hours_en ?? ''; if (r.hours_verified === undefined) r.hours_verified = false; if (!r.contact_phone) r.contact_phone = r.phone ?? ''; if (!r.upazila) r.upazila = ''; }
    if (combined.length > 0) {
      return { facilities: combined, source: 'supabase' };
    }
  }

  return { facilities: SAMPLE_FACILITIES, source: 'sample' };
}

export async function fetchHealthArticles(): Promise<{
  articles: HealthArticleRecord[];
  source: 'supabase' | 'sample';
}> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('health_articles')
      .select('*')
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return { articles: data as HealthArticleRecord[], source: 'supabase' };
    }
  }
  return { articles: SAMPLE_HEALTH_ARTICLES, source: 'sample' };
}

// ----------------------------------------------------------------------------
// PRIVATE PATIENT PROFILE (NEVER EXPOSED PUBLICLY)
// ----------------------------------------------------------------------------
export async function fetchPatientProfile(userId?: string): Promise<PatientProfileRecord> {
  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('patient_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (!error && data) {
      return data as PatientProfileRecord;
    }
  }

  if (userId) {
    try {
      const raw = window.localStorage.getItem(`${LOCAL_PATIENT_PROFILE_KEY}_${userId}`);
      if (raw) return JSON.parse(raw) as PatientProfileRecord;
    } catch {
      // ignore storage errors
    }
  }

  return { ...EMPTY_PATIENT_PROFILE, user_id: userId || '' };
}

export async function savePatientProfile(
  profile: PatientProfileRecord,
  userId?: string,
): Promise<{ persistedToSupabase: boolean; error?: string }> {
  if (!userId) {
    return {
      persistedToSupabase: false,
      error: 'Authentication is required to save private patient health information.',
    };
  }

  const sanitized: PatientProfileRecord = {
    ...profile,
    user_id: userId,
    full_name: profile.full_name.trim(),
    phone: profile.phone.trim(),
    district: profile.district.trim(),
    emergency_contact_name: profile.emergency_contact_name.trim(),
    emergency_contact_phone: profile.emergency_contact_phone.trim(),
    allergies_note: profile.allergies_note.trim(),
    chronic_conditions_note: profile.chronic_conditions_note.trim(),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('patient_profiles')
      .upsert(sanitized, { onConflict: 'user_id' });
    if (error) {
      return { persistedToSupabase: false, error: error.message };
    }
    return { persistedToSupabase: true };
  }

  try {
    window.localStorage.setItem(`${LOCAL_PATIENT_PROFILE_KEY}_${userId}`, JSON.stringify(sanitized));
  } catch {
    // ignore storage errors
  }
  return { persistedToSupabase: false };
}

// ----------------------------------------------------------------------------
// APPOINTMENT REQUESTS (ALWAYS CREATED AS 'pending_confirmation')
// ----------------------------------------------------------------------------
function readLocalAppointments(userId?: string): AppointmentRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_APPOINTMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AppointmentRecord[];
    if (!Array.isArray(parsed)) return [];
    return userId ? parsed.filter((a) => a.patient_user_id === userId) : parsed;
  } catch {
    return [];
  }
}

function writeLocalAppointments(list: AppointmentRecord[]): void {
  try {
    window.localStorage.setItem(LOCAL_APPOINTMENTS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function fetchUserAppointments(userId?: string): Promise<AppointmentRecord[]> {
  if (!userId) return [];

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('patient_user_id', userId)
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data as AppointmentRecord[];
    }
  }

  return readLocalAppointments(userId);
}

export async function fetchAllAppointmentsForAdmin(): Promise<AppointmentRecord[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (!error && data) {
      return data as AppointmentRecord[];
    }
  }
  return readLocalAppointments();
}

export async function createAppointmentRequest(params: {
  userId?: string;
  doctor: DoctorRecord;
  consultationMode: ConsultationMode;
  preferredDate: string;
  preferredTimeSlot: string;
  patientName: string;
  patientPhone: string;
  visitReason: string;
}): Promise<{ appointment: AppointmentRecord | null; persistedToSupabase: boolean; error?: string }> {
  const effectiveUserId = params.userId || 'local-preview-patient';
  const nowIso = new Date().toISOString();

  // Never falsely mark a newly created request as confirmed
  const newRecord: AppointmentRecord = {
    id: `appt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    patient_user_id: effectiveUserId,
    doctor_id: params.doctor.is_sample ? null : params.doctor.id,
    doctor_name_snapshot: params.doctor.full_name_en,
    specialty_snapshot: params.doctor.specialty_en,
    facility_snapshot: params.doctor.primary_facility_en,
    consultation_mode: params.consultationMode,
    preferred_date: params.preferredDate,
    preferred_time_slot: params.preferredTimeSlot,
    patient_name: params.patientName.trim(),
    patient_phone: params.patientPhone.trim(),
    visit_reason: params.visitReason.trim(),
    status: 'pending_confirmation',
    telemedicine_provider: 'not_configured',
    provider_note: '',
    cancellation_reason: '',
    created_at: nowIso,
    updated_at: nowIso,
  };

  if (isSupabaseConfigured && supabase && params.userId) {
    const { data, error } = await supabase
      .from('appointments')
      .insert({
        patient_user_id: params.userId,
        doctor_id: params.doctor.is_sample ? null : params.doctor.id,
        doctor_name_snapshot: newRecord.doctor_name_snapshot,
        specialty_snapshot: newRecord.specialty_snapshot,
        facility_snapshot: newRecord.facility_snapshot,
        consultation_mode: newRecord.consultation_mode,
        preferred_date: newRecord.preferred_date,
        preferred_time_slot: newRecord.preferred_time_slot,
        patient_name: newRecord.patient_name,
        patient_phone: newRecord.patient_phone,
        visit_reason: newRecord.visit_reason,
        status: 'pending_confirmation',
      })
      .select()
      .maybeSingle();

    if (error) {
      return { appointment: null, persistedToSupabase: false, error: error.message };
    }

    return {
      appointment: (data as AppointmentRecord) ?? newRecord,
      persistedToSupabase: true,
    };
  }

  const all = readLocalAppointments();
  writeLocalAppointments([newRecord, ...all]);
  return { appointment: newRecord, persistedToSupabase: false };
}

export async function cancelUserAppointment(
  appointmentId: string,
  reason: string,
  userId?: string,
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured && supabase && userId) {
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled', cancellation_reason: reason.trim() })
      .eq('id', appointmentId)
      .eq('patient_user_id', userId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const all = readLocalAppointments();
  const updated = all.map((a) =>
    a.id === appointmentId
      ? {
          ...a,
          status: 'cancelled' as AppointmentStatus,
          cancellation_reason: reason.trim(),
          updated_at: new Date().toISOString(),
        }
      : a,
  );
  writeLocalAppointments(updated);
  return { ok: true };
}

export async function adminUpdateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus,
  providerNote: string,
  adminUserId?: string,
): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured && supabase && adminUserId) {
    const { error } = await supabase
      .from('appointments')
      .update({
        status,
        provider_note: providerNote.trim(),
        confirmed_by: status === 'confirmed' ? adminUserId : null,
        confirmed_at: status === 'confirmed' ? new Date().toISOString() : null,
      })
      .eq('id', appointmentId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const all = readLocalAppointments();
  const updated = all.map((a) =>
    a.id === appointmentId
      ? { ...a, status, provider_note: providerNote.trim(), updated_at: new Date().toISOString() }
      : a,
  );
  writeLocalAppointments(updated);
  return { ok: true };
}

// ----------------------------------------------------------------------------
// SAVED DOCTORS (STRICTLY USER-OWNED)
// ----------------------------------------------------------------------------
export function loadLocalSavedDoctors(): SavedDoctorRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SAVED_DOCTORS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedDoctorRecord[]) : [];
  } catch {
    return [];
  }
}

export async function toggleSavedDoctor(
  doctor: DoctorRecord,
  userId?: string,
): Promise<SavedDoctorRecord[]> {
  const current = loadLocalSavedDoctors();
  const exists = current.some((d) => d.doctor_ref_id === doctor.id);
  const next: SavedDoctorRecord[] = exists
    ? current.filter((d) => d.doctor_ref_id !== doctor.id)
    : [
        {
          id: `saved-doc-${Date.now()}`,
          doctor_ref_id: doctor.id,
          doctor_name_bn: doctor.full_name_bn,
          doctor_name_en: doctor.full_name_en,
          specialty_bn: doctor.specialty_bn,
          specialty_en: doctor.specialty_en,
          facility_name: doctor.primary_facility_en,
          division: doctor.division,
          created_at: new Date().toISOString(),
        },
        ...current,
      ];

  try {
    window.localStorage.setItem(LOCAL_SAVED_DOCTORS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }

  if (isSupabaseConfigured && supabase && userId) {
    if (exists) {
      await supabase
        .from('saved_doctors')
        .delete()
        .eq('user_id', userId)
        .eq('doctor_ref_id', doctor.id);
    } else {
      await supabase.from('saved_doctors').upsert(
        {
          user_id: userId,
          doctor_ref_id: doctor.id,
          doctor_name_bn: doctor.full_name_bn,
          doctor_name_en: doctor.full_name_en,
          specialty_bn: doctor.specialty_bn,
          specialty_en: doctor.specialty_en,
          facility_name: doctor.primary_facility_en,
          division: doctor.division,
        },
        { onConflict: 'user_id,doctor_ref_id' },
      );
    }
  }

  return next;
}

export async function adminUpdateDoctorVerification(
  doctorId: string,
  newStatus: VerificationStatus,
  reviewNotes: string,
  adminUserId?: string,
): Promise<{ persistedToSupabase: boolean; error?: string }> {
  if (isSupabaseConfigured && supabase && adminUserId) {
    const { error } = await supabase
      .from('doctors')
      .update({ verification_status: newStatus })
      .eq('id', doctorId);
    if (error) return { persistedToSupabase: false, error: error.message };

    await supabase.from('provider_verifications').insert({
      entity_type: 'doctor',
      entity_id: doctorId,
      entity_name: doctorId,
      previous_status: 'unverified',
      new_status: newStatus,
      reviewed_by: adminUserId,
      review_notes: reviewNotes.trim(),
    });
    return { persistedToSupabase: true };
  }
  return { persistedToSupabase: false };
}
