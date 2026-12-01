import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell';
import { PatientHealthPanel } from '../../components/dashboard/PatientHealthPanel';

export function DoctorKhanaPatientPage() {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  return (
    <DoctorKhanaShell>
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#006A4E]">
              {isBn ? 'রোগীর ব্যক্তিগত হেলথ হাব' : 'PRIVATE PATIENT HUB'}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {isBn
                ? 'আমার স্বাস্থ্য প্রোফাইল ও অ্যাপয়েন্টমেন্ট'
                : 'My Health Profile & Appointments'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {isBn
                ? 'আপনার সংরক্ষিত চিকিৎসক, অ্যাপয়েন্টমেন্ট অনুরোধ, জরুরি যোগাযোগ ও স্বাস্থ্য বিজ্ঞপ্তি এক জায়গায় নিরাপদে পরিচালনা করুন।'
                : 'Manage your private patient profile, appointment requests, saved doctors, and healthcare notifications in one access-restricted space.'}
            </p>
          </div>
          <Link
            to="/dashboard/health"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>{isBn ? 'মূল ড্যাশবোর্ডে দেখুন' : 'Open in Main Dashboard'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PatientHealthPanel />
      </section>
    </DoctorKhanaShell>
  );
}
