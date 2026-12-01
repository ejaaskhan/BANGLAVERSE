import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  HeartPulse,
  PhoneCall,
  ShieldAlert,
  Siren,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { DoctorKhanaShell } from '../../components/DoctorKhanaShell';
import { VERIFIED_EMERGENCY_CONTACTS } from '../../data/doctorKhanaData';

export function DoctorKhanaEmergencyPage() {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const redFlags = [
    {
      titleBn: 'তীব্র বুক ব্যথা, চাপ বা শ্বাসকষ্ট',
      titleEn: 'Severe Chest Pain, Pressure, or Difficulty Breathing',
      detailBn: 'বুক থেকে বাম হাত, পিঠ বা চোয়ালে ব্যথা ছড়ালে বা হঠাৎ শ্বাস নিতে কষ্ট হলে দেরি করবেন না।',
      detailEn: 'Sudden chest tightness, pain spreading to arm/jaw/back, or severe shortness of breath.',
    },
    {
      titleBn: 'স্ট্রোকের লক্ষণ (মুখ বেঁকে যাওয়া, হাত দুর্বল হওয়া, কথা জড়িয়ে যাওয়া)',
      titleEn: 'Sudden Stroke Signs (Face Drooping, Arm Weakness, Slurred Speech)',
      detailBn: 'হঠাৎ শরীরের একপাশ অবশ হয়ে যাওয়া বা কথা বলতে অসুবিধা হলে প্রতিটি মিনিট অত্যন্ত গুরুত্বপূর্ণ।',
      detailEn: 'Immediate emergency hospital evaluation is critical when sudden neurological symptoms appear.',
    },
    {
      titleBn: 'অনিয়ন্ত্রিত রক্তক্ষরণ, গুরুতর আঘাত বা অজ্ঞান হয়ে যাওয়া',
      titleEn: 'Uncontrolled Bleeding, Major Trauma, or Unconsciousness',
      detailBn: 'সড়ক দুর্ঘটনা, মাথায় আঘাত, খিঁচুনি বা জ্ঞান হারানো অবস্থায় জরুরি হাসপাতালে নিন।',
      detailEn: 'Road injuries, head trauma, seizures, or sudden loss of consciousness require immediate ER care.',
    },
    {
      titleBn: 'গর্ভাবস্থায় বিপদসংকেত',
      titleEn: 'Pregnancy Danger Signs',
      detailBn: 'গর্ভাবস্থায় রক্তপাত, তীব্র মাথাব্যথা ও ঝাপসা দৃষ্টি, খিঁচুনি বা শিশুর নড়াচড়া কমে যাওয়া।',
      detailEn: 'Vaginal bleeding, severe headache with blurred vision, convulsions, or reduced fetal movement.',
    },
    {
      titleBn: 'বিষক্রিয়া, সাপে কাটা বা তীব্র অ্যালার্জিক প্রতিক্রিয়া',
      titleEn: 'Poisoning, Snakebite, or Severe Allergic Reaction',
      detailBn: 'ঠোঁট/গলা ফুলে যাওয়া, বিষপান বা সাপে কাটার ক্ষেত্রে ঝাড়ফুঁক না করে সরাসরি সরকারি হাসপাতালের জরুরি বিভাগে যান।',
      detailEn: 'Swelling of throat/lips, accidental poisoning, or snakebite — go straight to the nearest hospital ER.',
    },
    {
      titleBn: 'শিশুর তীব্র শ্বাসকষ্ট, খিঁচুনি বা পানিশূন্যতা',
      titleEn: 'Infant or Child Respiratory Distress, Seizures, or Severe Dehydration',
      detailBn: 'শিশু খেতে না পারা, বুকের খাঁচা দেবে যাওয়া, নিস্তেজ হয়ে পড়া বা প্রবল জ্বরের সাথে খিঁচুনি।',
      detailEn: 'Inability to feed, chest indrawing, lethargy, or high fever with convulsions.',
    },
  ];

  return (
    <DoctorKhanaShell>
      {/* Urgent Header */}
      <section className="border-b border-[#F42A41]/25 bg-[#061428] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#F42A41]">
              <Siren className="h-4 w-4" />
              <span>
                {isBn ? 'জরুরি স্বাস্থ্যসেবা নির্দেশিকা — বাংলাদেশ' : 'EMERGENCY GUIDANCE — BANGLADESH'}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
              {isBn
                ? 'জীবন-হুমকির জরুরি অবস্থায় অবিলম্বে ৯৯৯-এ কল করুন বা নিকটতম হাসপাতালের জরুরি বিভাগে যান'
                : 'In a Life-Threatening Emergency, Call 999 or Go Immediately to the Nearest Emergency Room'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {isBn
                ? 'এই পৃষ্ঠায় কেবল বাংলাদেশের যাচাইকৃত সরকারি জরুরি নম্বর প্রদর্শিত হয়েছে। জরুরি শারীরিক অবস্থায় অনলাইন অ্যাপয়েন্টমেন্ট বা আর্টিকেলের ওপর নির্ভর করবেন না।'
                : 'Only verified Bangladesh national emergency and public health helpline numbers are displayed below. Never wait for online appointments or web articles during an urgent medical crisis.'}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Verified Emergency Contacts Only */}
        <div className="grid gap-6 md:grid-cols-2">
          {VERIFIED_EMERGENCY_CONTACTS.map((contact) => {
            const isPrimary = contact.number === '999';
            return (
              <div
                key={contact.number}
                className={`rounded-lg border p-6 ${
                  isPrimary
                    ? 'border-[#F42A41]/40 bg-[#F42A41]/5'
                    : 'border-[#006A4E]/35 bg-[#006A4E]/5'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        isPrimary ? 'text-[#F42A41]' : 'text-[#006A4E]'
                      }`}
                    >
                      {isBn ? 'যাচাইকৃত জাতীয় নম্বর' : 'Verified Official Number'}
                    </p>
                    <p className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                      {contact.number}
                    </p>
                  </div>
                  <a
                    href={`tel:${contact.number}`}
                    className={`inline-flex items-center gap-2 whitespace-nowrap rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                      isPrimary
                        ? 'bg-[#F42A41] hover:bg-[#d92036]'
                        : 'bg-[#006A4E] hover:bg-[#00553e]'
                    }`}
                  >
                    <PhoneCall className="h-4 w-4" />
                    <span>
                      {isBn ? `কল করুন ${contact.number}` : `Call ${contact.number}`}
                    </span>
                  </a>
                </div>

                <h2 className="mt-4 text-base font-bold text-slate-900">
                  {isBn ? contact.title_bn : contact.title_en}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {isBn ? contact.scope_bn : contact.scope_en}
                </p>
                <p className="mt-3 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
                  {isBn ? 'কর্তৃপক্ষ:' : 'Authority:'}{' '}
                  {isBn ? contact.operator_bn : contact.operator_en}
                </p>
              </div>
            );
          })}
        </div>

        {/* Life-Threatening Red Flags */}
        <div className="mt-10 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F42A41]" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isBn
                  ? 'কখন দেরি না করে সরাসরি হাসপাতালের জরুরি বিভাগে যাবেন'
                  : 'When to Seek Immediate Emergency Hospital Care'}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {isBn
                  ? 'নিচের যেকোনো লক্ষণ দেখা দিলে কোনো অনলাইন পরামর্শের অপেক্ষা না করে সরাসরি জরুরি বিভাগে যান অথবা ৯৯৯ নম্বরে কল করুন।'
                  : 'If you or someone near you experiences any of the following warning signs, go immediately to the nearest hospital emergency department or dial 999.'}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {redFlags.map((flag) => (
              <div
                key={flag.titleEn}
                className="rounded-md border border-slate-200 bg-slate-50/70 p-4"
              >
                <h3 className="flex items-start gap-2 text-sm font-bold text-slate-900">
                  <HeartPulse className="mt-0.5 h-4 w-4 shrink-0 text-[#F42A41]" />
                  <span>{isBn ? flag.titleBn : flag.titleEn}</span>
                </h3>
                <p className="mt-1.5 pl-6 text-xs leading-relaxed text-slate-600">
                  {isBn ? flag.detailBn : flag.detailEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Secondary Guidance + Facilities Link */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Building2 className="h-5 w-5 text-[#006A4E]" />
              {isBn ? 'হাসপাতাল ও ব্লাড ব্যাংক ডিরেক্টরি' : 'Find Hospitals & Blood Banks'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isBn
                ? 'বিভাগ অনুযায়ী হাসপাতাল ও ব্লাড ব্যাংকের তালিকা দেখুন। নমুনা তালিকার ক্ষেত্রে যাওয়ার আগে ফোনে বা ৯৯৯-এ কল করে জরুরি বিভাগের প্রাপ্যতা যাচাই করুন।'
                : 'Browse hospitals and blood banks by division. Always call ahead or dial 999 to confirm real-time emergency bed or ambulance availability.'}
            </p>
            <Link
              to="/modules/digital-doctor-khana/facilities?category=hospital"
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#006A4E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00553e]"
            >
              <span>{isBn ? 'হাসপাতাল ডিরেক্টরি দেখুন' : 'Browse Hospital Directory'}</span>
            </Link>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldAlert className="h-5 w-5 text-slate-700" />
              {isBn ? 'জরুরি তথ্য ও পেশাদার চিকিৎসার পার্থক্য' : 'Safety & Information Boundary'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isBn
                ? 'ডিজিটাল ডাক্তার খানা কোনো অ্যাম্বুলেন্স ডিসপ্যাচ বা জরুরি চিকিৎসা কেন্দ্র নয় এবং এটি রোগ নির্ণয় বা ওষুধ নির্ধারণ করে না। আমরা কেবল যাচাইকৃত সরকারি জরুরি নম্বর ও স্বাস্থ্যসেবা অনুসন্ধানে সহায়তা করি।'
                : 'Digital Doctor Khana is not an ambulance dispatch center, does not provide medical diagnosis, and does not prescribe medicines. We surface verified national emergency numbers and help you discover healthcare providers safely.'}
            </p>
          </div>
        </div>
      </section>
    </DoctorKhanaShell>
  );
}
