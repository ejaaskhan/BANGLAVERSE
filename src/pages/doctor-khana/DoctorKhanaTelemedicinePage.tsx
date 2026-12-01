import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  FileText,
  Info,
  Lock,
  PhoneCall,
  ShieldCheck,
  Video,
  VideoOff,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell';

export function DoctorKhanaTelemedicinePage() {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const architecturePillars = [
    {
      icon: Video,
      titleBn: 'নিরাপদ ভিডিও কনসালটেশন আর্কিটেকচার',
      titleEn: 'Secure Video Consultation Integration',
      descBn:
        'লাইভকিট, অ্যাগোরা বা ডেইলি-র মতো এনক্রিপ্টেড WebRTC প্রোভাইডার সংযুক্ত করার জন্য সার্ভার-সাইড রুম টোকেন ও সেশন-মেয়াদ আর্কিটেকচার প্রস্তুত রাখা হয়েছে।',
      descEn:
        'Prepared adapter slots for encrypted WebRTC providers (e.g., LiveKit, Agora, Twilio Video, or Daily) using short-lived server-issued room tokens and automatic session expiry.',
      statusBn: 'প্রোভাইডার SDK সংযুক্ত নয়',
      statusEn: 'Video SDK Not Connected',
    },
    {
      icon: Lock,
      titleBn: 'রোগী-চিকিৎসক নিরাপদ যোগাযোগ ও গোপনীয়তা',
      titleEn: 'Doctor–Patient Communication & Privacy',
      descBn:
        'সকল ব্যক্তিগত স্বাস্থ্য নোট ও প্রাক-ভিজিট তথ্য শুধুমাত্র রোগী এবং অনুমোদিত চিকিৎসকের মধ্যে সীমাবদ্ধ রাখার জন্য ডেটাবেস স্তরে Row Level Security (RLS) যুক্ত করা হয়েছে।',
      descEn:
        'Pre-visit notes and patient profile data are protected by strict owner-scoped Row Level Security (RLS) so clinical context is never exposed publicly.',
      statusBn: 'ডেটাবেস নীতিমালা প্রস্তুত',
      statusEn: 'RLS Schema Ready',
    },
    {
      icon: FileText,
      titleBn: 'অ্যাপয়েন্টমেন্ট ও পরামর্শ রেকর্ড সংযোগ',
      titleEn: 'Linked Appointment & Consultation Records',
      descBn:
        'প্রতিটি টেলিমেডিসিন প্রাক-অনুরোধ একটি কাঠামোবদ্ধ অ্যাপয়েন্টমেন্ট রেকর্ডের সাথে যুক্ত থাকে, যেখানে চিকিৎসকের নিশ্চিতকরণ ও ফলো-আপ নোট সংরক্ষণযোগ্য।',
      descEn:
        'Each telemedicine pre-visit request links directly to the structured appointments table, tracking explicit provider confirmation, rescheduling, and follow-up notes.',
      statusBn: 'প্রাক-অনুরোধ ফ্লো সক্রিয়',
      statusEn: 'Pre-Visit Flow Active',
    },
    {
      icon: ShieldCheck,
      titleBn: 'যাচাইকৃত চিকিৎসক ও রোগীর সম্মতি',
      titleEn: 'Verified Clinician Onboarding & Consent',
      descBn:
        'কোনো অনলাইন সেশন চালু করার আগে চিকিৎসকের পরিচয় ও সনদ যাচাই এবং রোগীর ডিজিটাল সম্মতি বাধ্যতামূলক হিসেবে নকশা করা হয়েছে।',
      descEn:
        'Designed to require verified clinician credentials and explicit patient informed consent before any live teleconsultation room can be opened.',
      statusBn: 'যাচাইকরণ কনসোল প্রস্তুত',
      statusEn: 'Verification Gate Ready',
    },
  ];

  const preVisitChecklist = isBn
    ? [
        'আপনার বর্তমান লক্ষণ ও পূর্বের প্রেসক্রিপশন (যদি থাকে) হাতের কাছে রাখুন।',
        'অ্যালার্জি ও দীর্ঘমেয়াদি রোগের তথ্য আপনার প্রাইভেট পেশেন্ট প্রোফাইলে আপডেট করুন।',
        'অনলাইন পরামর্শে কোনো জরুরি জীবন-হুমকির চিকিৎসা সম্ভব নয় — জরুরি অবস্থায় ৯৯৯ নম্বরে কল করুন।',
        'লাইভ ভিডিও সেশন কেবল অনুমোদিত ভিডিও প্রোভাইডার যুক্ত ও চিকিৎসক নিশ্চিত করার পরই চালু হবে।',
      ]
    : [
        'Keep a clear list of your questions, current medications, and prior lab reports ready.',
        'Update your allergy and chronic condition notes inside your private Patient Hub.',
        'Never use telemedicine for medical emergencies — dial 999 or visit an emergency room immediately.',
        'Live video rooms will activate only after a video provider SDK is configured and a verified clinician confirms your slot.',
      ];

  return (
    <DoctorKhanaShell>
      {/* Hero */}
      <section className="bg-[#061428] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#06B6D4]">
              {isBn ? 'টেলিমেডিসিন প্রস্তুতি ওয়ার্কস্পেস' : 'TELEMEDICINE READINESS WORKSPACE'}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {isBn
                ? 'নিরাপদ অনলাইন পরামর্শ আর্কিটেকচার ও প্রাক-ভিজিট অনুরোধ'
                : 'Secure Teleconsultation Architecture & Pre-Visit Preparation'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {isBn
                ? 'ভবিষ্যৎ লাইভ ভিডিও কনসালটেশনের জন্য নিরাপদ অবকাঠামো প্রস্তুত রাখা হয়েছে। বর্তমানে আপনি প্রাক-ভিজিট অনুরোধ জমা দিতে এবং আপনার স্বাস্থ্য তথ্য গুছিয়ে রাখতে পারবেন।'
                : 'Built to support future encrypted doctor-patient video consultations across Bangladesh. Today, you can prepare your pre-visit intake and submit a telemedicine pre-visit request.'}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Honest Integration Status Notice */}
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-amber-950">
          <div className="flex items-start gap-3">
            <VideoOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h2 className="text-sm font-bold">
                {isBn
                  ? 'লাইভ ভিডিও কলিং এখনও সক্রিয় নয় (প্রস্তুতি মোড)'
                  : 'Live Video Calling Is Not Active Yet (Readiness Mode)'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                {isBn
                  ? 'ডিজিটাল ডাক্তার খানা কোনো নকল ভিডিও কলিং স্ক্রিন বা কাল্পনিক লাইভ ডাক্তার চ্যাট দেখায় না। প্রকৃত WebRTC/ভিডিও প্রোভাইডার (যেমন LiveKit, Agora, Twilio বা Daily) কনফিগার এবং যাচাইকৃত চিকিৎসক যুক্ত হওয়ার পরই রিয়েল-টাইম ভিডিও পরামর্শ চালু হবে।'
                  : 'Digital Doctor Khana does not simulate fake video calls or pretend real-time doctor consultations are live. Real-time video rooms will open only when an actual WebRTC/video provider integration (e.g., LiveKit, Agora, Twilio Video, or Daily) is configured and verified clinicians are onboarded.'}
              </p>
            </div>
          </div>
        </div>

        {/* 4 Architecture Cards */}
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {architecturePillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.titleEn}
                className="rounded-lg border border-slate-200 bg-white p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-[#006A4E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {isBn ? pillar.statusBn : pillar.statusEn}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {isBn ? pillar.titleBn : pillar.titleEn}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {isBn ? pillar.descBn : pillar.descEn}
                </p>
              </div>
            );
          })}
        </div>

        {/* Pre-Visit Readiness & Action Panel */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
            <h2 className="text-base font-bold text-slate-900">
              {isBn ? 'টেলিমেডিসিন প্রাক-ভিজিট প্রস্তুতি তালিকা' : 'Telemedicine Pre-Visit Checklist'}
            </h2>
            <ul className="mt-4 space-y-3">
              {preVisitChecklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006A4E]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#006A4E]">
                <Info className="h-4 w-4" />
                {isBn ? 'এখন কী করতে পারবেন' : 'Available Now'}
              </p>
              <h3 className="mt-2 text-base font-bold text-slate-900">
                {isBn
                  ? 'টেলিমেডিসিন প্রাক-ভিজিট অনুরোধ জমা দিন'
                  : 'Submit a Telemedicine Pre-Visit Request'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {isBn
                  ? 'পছন্দের চিকিৎসক ও সময় উল্লেখ করে প্রাক-অনুরোধ সংরক্ষণ করুন। লাইভ ভিডিও প্রোভাইডার যুক্ত হলে এবং চিকিৎসক নিশ্চিত করলে আপনাকে জানানো হবে।'
                  : 'Log your preferred clinician, date, and visit note now. Requests stay in Pending Provider Confirmation status until a verified provider confirms.'}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/modules/digital-doctor-khana/appointments?mode=telemedicine_request"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#006A4E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#00553e]"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>
                  {isBn ? 'প্রাক-ভিজিট অনুরোধ ফর্মে যান' : 'Open Pre-Visit Request Form'}
                </span>
              </Link>
              <Link
                to="/modules/digital-doctor-khana/patient"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <FileText className="h-4 w-4" />
                <span>
                  {isBn ? 'আমার প্রাইভেট পেশেন্ট প্রোফাইল' : 'Prepare My Patient Profile'}
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Emergency Reminder */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#F42A41]/30 bg-[#F42A41]/5 p-4 text-xs text-slate-800">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F42A41]" />
            <span>
              {isBn
                ? 'টেলিমেডিসিন কোনো জরুরি চিকিৎসা সেবা নয়। জীবন-হুমকির লক্ষণে অবিলম্বে ৯৯৯-এ কল করুন বা নিকটতম হাসপাতালের জরুরি বিভাগে যান।'
                : 'Telemedicine is never appropriate for medical emergencies. For urgent or life-threatening symptoms, call 999 or go to the nearest emergency room immediately.'}
            </span>
          </div>
          <Link
            to="/modules/digital-doctor-khana/emergency"
            className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-[#F42A41] hover:underline"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>{isBn ? 'জরুরি নির্দেশিকা দেখুন' : 'View Emergency Guidance'}</span>
          </Link>
        </div>
      </section>
    </DoctorKhanaShell>
  );
}
