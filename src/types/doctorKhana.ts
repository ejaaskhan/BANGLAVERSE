export type VerificationStatus = 'unverified' | 'pending_review' | 'verified' | 'suspended';

export type FacilityCategory =
  | 'hospital'
  | 'clinic'
  | 'diagnostic_center'
  | 'blood_bank'
  | 'pharmacy';

export type HealthArticleCategory =
  | 'general_wellness'
  | 'preventive_healthcare'
  | 'maternal_child'
  | 'nutrition'
  | 'first_aid'
  | 'public_health'
  | 'dengue'
  | 'diabetes'
  | 'maternal'
  | 'child_health'
  | 'mental_health'
  | 'heart'
  | 'respiratory';

export type AppointmentStatus =
  | 'pending_confirmation'
  | 'confirmed'
  | 'rescheduled'
  | 'cancelled'
  | 'completed';

export type ConsultationMode = 'in_person' | 'telemedicine_request';

export interface DoctorCredentialRecord {
  id: string;
  doctor_id: string;
  degree_title: string;
  institution: string;
  registration_body: string;
  is_verified: boolean;
  reviewed_at: string | null;
}

export interface DoctorRecord {
  id: string;
  full_name_bn: string;
  full_name_en: string;
  specialty_key: string;
  specialty_bn: string;
  specialty_en: string;
  qualifications_summary: string;
  experience_years: number | null;
  primary_facility_bn: string;
  primary_facility_en: string;
  consultation_info_bn: string;
  consultation_info_en: string;
  consultation_fee_bdt: number | null;
  telemedicine_ready: boolean;
  division: string;
  district: string;
  address_bn: string;
  address_en: string;
  contact_phone: string;
  verification_status: VerificationStatus;
  is_sample: boolean;
  credentials?: DoctorCredentialRecord[];
}

export interface FacilityRecord {
  id: string;
  category: FacilityCategory;
  name_bn: string;
  name_en: string;
  division: string;
  district: string;
  address_bn: string;
  address_en: string;
  latitude: number | null;
  longitude: number | null;
  services_bn: string[];
  services_en: string[];
  contact_phone: string;
  emergency_capable: boolean;
  operating_hours: string;
  hours_verified: boolean;
  verification_status: VerificationStatus;
  is_sample: boolean;
}

export interface PatientProfileRecord {
  user_id: string;
  full_name: string;
  phone: string;
  division: string;
  district: string;
  birth_year: number | null;
  blood_group: '' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  emergency_contact_name: string;
  emergency_contact_phone: string;
  allergies_note: string;
  chronic_conditions_note: string;
  preferred_language: 'bn' | 'en';
}

export interface AppointmentRecord {
  id: string;
  patient_user_id: string;
  doctor_id: string | null;
  doctor_name_snapshot: string;
  specialty_snapshot: string;
  facility_snapshot: string;
  consultation_mode: ConsultationMode;
  preferred_date: string;
  preferred_time_slot: string;
  patient_name: string;
  patient_phone: string;
  visit_reason: string;
  status: AppointmentStatus;
  telemedicine_provider: string;
  provider_note: string;
  cancellation_reason: string;
  created_at: string;
  updated_at: string;
}

export interface SavedDoctorRecord {
  id: string;
  doctor_ref_id: string;
  doctor_name_bn: string;
  doctor_name_en: string;
  specialty_bn: string;
  specialty_en: string;
  facility_name: string;
  division: string;
  created_at: string;
}

export interface HealthArticleRecord {
  id: string;
  category: HealthArticleCategory;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  summary_en: string;
  body_bn: string;
  body_en: string;
  source_organization: string;
  source_reference_note: string;
  reviewed_date: string;
  moderation_status: 'pending_review' | 'published' | 'archived';
  is_sample: boolean;
}

export interface ProviderVerificationLog {
  id: string;
  entity_type: 'doctor' | 'hospital' | 'clinic' | 'diagnostic_center' | 'healthcare_service';
  entity_id: string;
  entity_name: string;
  previous_status: VerificationStatus;
  new_status: VerificationStatus;
  review_notes: string;
  created_at: string;
}
