import type {
  CommunityPostItem,
  CountryCode,
  CountryInfo,
  EmbassyItem,
  ProbashiServiceGuide,
} from '../types/ecosystem';

export const TOP_8_COUNTRIES: CountryInfo[] = [
  {
    code: 'ksa',
    iso: 'SA',
    regionKey: 'middle_east',
    name: { bn: 'সৌদি আরব (KSA)', en: 'Saudi Arabia (KSA)' },
    region: { bn: 'মধ্যপ্রাচ্য', en: 'Middle East' },
    currencyCode: 'SAR',
    emergencyNumber: '911 (Unified Emergency) · 997 (Ambulance)',
    overview: {
      bn: 'রিয়াদ, জেদ্দা, দাম্মাম ও মক্কা-মদিনায় অবস্থানরত বৃহৎ বাংলাদেশি প্রবাসী জনগোষ্ঠীর জন্য ব্যবহারিক তথ্য, ইকামা ও পাসপোর্ট চেকলিস্ট এবং পারিবারিক সহায়তা গাইড।',
      en: 'Practical informational directory for Bangladeshis living and working across Riyadh, Jeddah, Dammam, Makkah, and Madinah covering Iqama, visas, formal remittance, and family care.',
    },
    passportGuide: {
      bn: 'ইকামা (Iqama) ও পাসপোর্টের মেয়াদ শেষ হওয়ার কমপক্ষে ৬ মাস আগেই নবায়নের আবেদন শুরু করুন এবং রসিদ ও ডেলিভারি স্লিপ সংরক্ষণ করুন।',
      en: 'Start e-Passport renewal at least 6 months ahead of passport or Iqama expiry and retain official payment and delivery receipts safely.',
    },
    visaGuide: {
      bn: 'কর্মসংস্থান ভিসা, কফিল পরিবর্তন (Qiwa), এক্সিট/রি-এন্ট্রি ভিসা এবং ফ্যামিলি ভিজিট ভিসার জন্য সৌদি শ্রম ও অভিবাসন বিধিমালা (Absher/Qiwa) অনুসরণ করুন।',
      en: 'Check work visas, contract transfers (Qiwa), exit/re-entry permits, and family visit rules strictly via official Saudi platforms (Absher/Qiwa).',
    },
    remittanceGuide: {
      bn: 'বৈধ সৌদি ব্যাংকিং অ্যাপ বা অনুমোদিত রেমিট্যান্স হাউস ব্যবহার করুন; অনানুষ্ঠানিক বা হুন্ডি চ্যানেল এড়িয়ে চলুন।',
      en: 'Remit strictly through Saudi Central Bank-licensed banks or regulated remittance apps; avoid informal transfer channels.',
    },
    jobSkillGuide: {
      bn: 'নির্মাণ, স্বাস্থ্যসেবা, হসপিটালিটি ও কারিগরি খাতে স্বীকৃত দক্ষতা পরীক্ষা (Skill Verification Program - SVP) ও আরবি/ইংরেজি ভাষাজ্ঞান ক্যারিয়ারে সহায়ক।',
      en: 'Stay updated on the Skill Verification Program (SVP) for technical trades, safety certifications, and basic Arabic/English workplace communication.',
    },
    travelGuide: {
      bn: 'উমরাহ বা ছুটিতে যাতায়াতের আগে এক্সিট/রি-এন্ট্রি ভিসার শেষ তারিখ, ইকামার মেয়াদ ও অনুমোদিত ছুটিপত্র যাচাই করুন।',
      en: 'Confirm Exit/Re-Entry visa expiry dates, Iqama validity, and employer leave approval before booking return flights.',
    },
    communityTip: {
      bn: 'রিয়াদ, জেদ্দা ও দাম্মামে কমিউনিটি সহায়তা ডেস্ক এবং আইনি সচেতনতা সেশনের খোঁজ রাখুন।',
      en: 'Stay informed about legal awareness sessions, Bengali community schools, and support networks across Riyadh, Jeddah, and Dammam.',
    },
    visaTypes: [
      { bn: 'ওয়ার্ক ভিসা ও ইকামা (Employment & Iqama Residency)', en: 'Employment Work Visa & Iqama Residency' },
      { bn: 'এক্সিট / রি-এন্ট্রি ভিসা (ছুটিতে দেশে যাতায়াত)', en: 'Exit / Re-Entry Visa for Home Leave' },
      { bn: 'ফ্যামিলি ভিজিট ও স্থায়ী ফ্যামিলি রেসিডেন্সি ভিসা', en: 'Family Visit & Dependent Residency Visa' },
      { bn: 'পেশা পরিবর্তন ও কফিল ট্রান্সফার (Qiwa ডিজিটাল চুক্তি)', en: 'Employer Transfer via Digital Qiwa Contract' },
    ],
    documentChecklist: [
      { bn: 'মূল পাসপোর্ট (কমপক্ষে ৬ মাস মেয়াদসহ) ও রঙিন ফটোকপি', en: 'Original passport (6+ months validity) & color photocopies' },
      { bn: 'বৈধ ইকামা (Iqama) কার্ড ও Absher/Tawakkalna ডিজিটাল কপি', en: 'Valid Iqama card & Absher/Tawakkalna digital status' },
      { bn: 'লিখিত ও সত্যায়িত চাকরির চুক্তিপত্র (Qiwa কপি)', en: 'Signed written employment contract (Qiwa record)' },
      { bn: 'বিএমইটি (BMET) স্মার্ট কার্ড ও পুলিশ ক্লিয়ারেন্সের কপি', en: 'BMET Smart Card & police clearance backup copies' },
      { bn: 'বাংলাদেশি এনআইডি ও জন্মনিবন্ধনের স্ক্যান কপি', en: 'Scanned copies of Bangladesh NID and birth registration' },
      { bn: 'জরুরি পারিবারিক যোগাযোগ ও স্বাস্থ্য বীমা কার্ডের তথ্য', en: 'Emergency family contacts & Saudi medical insurance card details' },
    ],
    remittanceChannels: [
      { bn: 'অনুমোদিত সৌদি ব্যাংক রেমিট্যান্স সেবা (Al Rajhi Tahweel, SNB QuickPay, Enjaz)', en: 'Licensed Saudi bank corridors (e.g., Tahweel Al Rajhi, SNB QuickPay, Enjaz)' },
      { bn: 'লাইসেন্সপ্রাপ্ত ডিজিটাল ওয়ালেট ও এক্সচেঞ্জ (STC Pay, Urpay, Ersal)', en: 'Regulated digital remittance apps (e.g., STC Pay, Urpay, Ersal)' },
      { bn: 'সরাসরি বাংলাদেশের তফসিলি ব্যাংক অ্যাকাউন্ট বা অনুমোদিত MFS চ্যানেল', en: 'Direct credit to Bangladesh scheduled bank accounts or approved MFS' },
    ],
    skillTips: [
      { bn: 'ইলেকট্রিক্যাল, প্লাম্বিং, ওয়েল্ডিং ও এসি টেকনিশিয়ানদের জন্য SVP দক্ষতা সনদ সংগ্রহ করুন', en: 'Obtain Saudi Skill Verification Program (SVP) trade certificates where required' },
      { bn: 'কর্মক্ষেত্রে মৌলিক আরবি ও নিরাপত্তা নির্দেশাবলি (OSHA/HSE) শিখে নিন', en: 'Learn foundational workplace Arabic phrases and HSE safety standards' },
      { bn: 'মৌখিক প্রতিশ্রুতির বদলে সর্বদা Qiwa পোর্টালে লিখিত বেতন ও আবাসন শর্ত যাচাই করুন', en: 'Verify salary, overtime, and housing terms strictly inside your Qiwa contract' },
    ],
    emergencyContacts: [
      { label: { bn: 'সৌদি একক জরুরি নম্বর (রিয়াদ/মক্কা/পূর্ব)', en: 'Saudi Unified Emergency' }, number: '911', note: { bn: 'পুলিশ, অগ্নি ও জরুরি সহায়তা', en: 'Police, fire & urgent response' } },
      { label: { bn: 'সৌদি অ্যাম্বুলেন্স (রেড ক্রিসেন্ট)', en: 'Saudi Ambulance (Red Crescent)' }, number: '997', note: { bn: 'চিকিৎসা জরুরি পরিস্থিতি', en: 'Medical emergencies nationwide' } },
      { label: { bn: 'সৌদি শ্রম মন্ত্রণালয় হেল্পলাইন', en: 'Saudi Labor Helpline (HRSD)' }, number: '19911', note: { bn: 'বেতন ও শ্রম চুক্তি অভিযোগ নির্দেশিকা', en: 'Labor contract & wage inquiries' } },
    ],
    familySupportNote: {
      bn: 'সৌদি আরব থেকে বাংলাদেশে থাকা পরিবারের জরুরি স্থানীয় সেবা, চিকিৎসা বা শিক্ষা সহায়তার জন্য নিচে প্রাইভেট ফ্যামিলি সাপোর্ট অনুরোধ পাঠাতে পারেন।',
      en: 'Coordinate trusted local services, healthcare appointments, or education support for your family in Bangladesh privately via Family Support.',
    },
    isSample: true,
  },
  {
    code: 'uae',
    iso: 'AE',
    regionKey: 'middle_east',
    name: { bn: 'সংযুক্ত আরব আমিরাত (UAE)', en: 'United Arab Emirates (UAE)' },
    region: { bn: 'মধ্যপ্রাচ্য', en: 'Middle East' },
    currencyCode: 'AED',
    emergencyNumber: '999 (Police) · 998 (Ambulance)',
    overview: {
      bn: 'দুবাই, আবুধাবি ও শারজাহসহ আমিরাতের বিভিন্ন শহরে বসবাসরত বাংলাদেশি কর্মী, উদ্যোক্তা ও পেশাজীবীদের জন্য সাধারণ তথ্য নির্দেশিকা।',
      en: 'Informational overview for Bangladeshi workers, entrepreneurs, and professionals residing across Abu Dhabi, Dubai, Sharjah, and the Northern Emirates.',
    },
    passportGuide: {
      bn: 'ই-পাসপোর্ট নবায়ন বা এমআরপি সেবার আগে মেয়াদ (কমপক্ষে ৬ মাস), এমিরেটস আইডি এবং বৈধ ভিসার কপি প্রস্তুত রাখুন। অ্যাপয়েন্টমেন্টের জন্য কেবল অফিসিয়াল সরকারি পোর্টাল ব্যবহার করুন।',
      en: 'Keep Emirates ID, valid residence visa copy, and current passport ready before scheduling e-Passport renewal through official government portals.',
    },
    visaGuide: {
      bn: 'কাজের ভিসা (MOHRE), ফ্যামিলি স্পনসরশিপ, গোল্ডেন/গ্রিন রেসিডেন্সি ও এমিরেটস আইডি নবায়নের নিয়মাবলি ICP/GDRFA অফিসিয়াল পোর্টালে যাচাই করুন।',
      en: 'Verify employment visas (MOHRE), Emirates ID timelines, and family sponsorship rules directly through UAE ICP and GDRFA federal portals.',
    },
    remittanceGuide: {
      bn: 'অনুমোদিত এক্সচেঞ্জ হাউস ও তফসিলি ব্যাংকের মাধ্যমে দেশে টাকা পাঠালে লেনদেনের রসিদ নিরাপদ থাকে এবং সরকারি প্রণোদনার শর্তাবলি প্রযোজ্য হতে পারে।',
      en: 'Use UAE Central Bank-licensed exchange houses or formal bank channels for traceable transfers and eligibility under prevailing Bangladesh Bank rules.',
    },
    jobSkillGuide: {
      bn: 'কাজের চুক্তিপত্র (MOHRE Offer Letter) স্বাক্ষরের আগে বেতন, আবাসন ও ওভারটাইম শর্তাবলি লিখিতভাবে বুঝে নিন এবং সত্যায়িত শিক্ষা/কারিগরি সনদ সংরক্ষণ করুন।',
      en: 'Review official MOHRE offer letters carefully for salary, housing, and overtime terms; keep MOFA-attested certificates accessible.',
    },
    travelGuide: {
      bn: 'ভ্রমণের আগে পাসপোর্টের মেয়াদ, এমিরেটস আইডি, রিটার্ন টিকিট এবং বিমানবন্দরের নিষিদ্ধ পণ্যের তালিকা যাচাই করুন।',
      en: 'Check passport validity, Emirates ID status, and UAE customs medicine/luggage rules prior to departure or return trips.',
    },
    communityTip: {
      bn: 'দুবাই, আবুধাবি ও শারজাহতে নিবন্ধিত কমিউনিটি কল্যাণ সংগঠন ও বাংলাদেশি পেশাজীবী ফোরামের সাথে যুক্ত থাকুন।',
      en: 'Connect with registered community welfare groups and professional circles across Dubai, Abu Dhabi, and Sharjah.',
    },
    visaTypes: [
      { bn: 'স্ট্যান্ডার্ড এমপ্লয়মেন্ট ভিসা (MOHRE / ফ্রি-জোন)', en: 'Standard Employment Visa (Mainland MOHRE & Free Zone)' },
      { bn: 'ফ্যামিলি স্পনসরশিপ রেসিডেন্সি ভিসা', en: 'Family Sponsorship Residency Visa' },
      { bn: 'গ্রিন ভিসা ও গোল্ডেন রেসিডেন্সি (দক্ষ পেশাজীবী/বিনিয়োগকারী)', en: 'Green Visa & Golden Residency (Skilled / Investor)' },
      { bn: 'ভিজিট ও জব-এক্সপ্লোরেশন ভিসা (সরকারি নিয়ম যাচাইসাপেক্ষে)', en: 'Visit & Job-Exploration Permits (Verify ICP rules)' },
    ],
    documentChecklist: [
      { bn: 'মূল পাসপোর্ট (৬ মাস মেয়াদ) ও ডিজিটাল স্ক্যান', en: 'Original passport (6+ months validity) & encrypted scan' },
      { bn: 'বৈধ এমিরেটস আইডি (Emirates ID) ও রেসিডেন্সি ভিসা পিডিএফ', en: 'Valid Emirates ID & ICP residence visa PDF' },
      { bn: 'MOHRE বা ফ্রি-জোন স্বাক্ষরিত চাকরির চুক্তিপত্র', en: 'Signed MOHRE or Free Zone labor contract' },
      { bn: 'সত্যায়িত শিক্ষাগত ও পেশাগত সনদপত্র (MOFA attestation)', en: 'Attested academic & trade certificates (MOFA)' },
      { bn: 'বাড়ি ভাড়ার চুক্তিপত্র (Ejari / Tawtheeq কপি, প্রযোজ্য ক্ষেত্রে)', en: 'Tenancy contract (Ejari / Tawtheeq) where applicable' },
      { bn: 'স্বাস্থ্য বীমা কার্ড ও বাংলাদেশি জরুরি পারিবারিক যোগাযোগ', en: 'UAE health insurance card & Bangladesh family contacts' },
    ],
    remittanceChannels: [
      { bn: 'UAE সেন্ট্রাল ব্যাংক অনুমোদিত এক্সচেঞ্জ হাউস (Al Ansari, Al Fardan, Lulu Exchange)', en: 'Central Bank-licensed exchanges (Al Ansari, Al Fardan, LuLu Exchange)' },
      { bn: 'বৈধ ব্যাংক অ্যাপ ও ডিজিটাল ওয়ালেট (Botim Pay, e& money, ব্যাংক ওয়্যার)', en: 'Licensed bank transfers & regulated UAE fintech wallets' },
      { bn: 'WPS (Wage Protection System) স্যালারি কার্ড থেকে অনুমোদিত রেমিট্যান্স', en: 'Direct regulated transfers from WPS salary cards' },
    ],
    skillTips: [
      { bn: 'আতিথেয়তা, লজিস্টিকস, ফ্যাসিলিটি ম্যানেজমেন্ট ও ড্রাইভিং লাইসেন্সে দক্ষতা বাড়ান', en: 'Upskill in hospitality, logistics, MEP/facility trades, or UAE driving licensing' },
      { bn: 'ভিজিট ভিসায় কাজ করা আইনত নিষিদ্ধ—বৈধ ওয়ার্ক পারমিট ছাড়া যোগদান করবেন না', en: 'Never work on a visit visa; confirm your legal work permit before starting' },
      { bn: 'বেতন সংক্রান্ত সমস্যায় WPS পে-স্লিপ ও চুক্তিপত্র সংরক্ষণ করুন', en: 'Keep WPS salary slips and employment contract copies for transparency' },
    ],
    emergencyContacts: [
      { label: { bn: 'ইউএই পুলিশ (জরুরি)', en: 'UAE Police Emergency' }, number: '999', note: { bn: 'জরুরি পুলিশ সহায়তা', en: 'Immediate police response' } },
      { label: { bn: 'অ্যাম্বুলেন্স', en: 'UAE Ambulance' }, number: '998', note: { bn: 'জরুরি চিকিৎসা ও অ্যাম্বুলেন্স', en: 'Urgent medical dispatch' } },
      { label: { bn: 'MOHRE শ্রম সহায়তা কেন্দ্র', en: 'MOHRE Labor Support' }, number: '600 590000', note: { bn: 'বেতন ও শ্রম অধিকার জিজ্ঞাসা', en: 'Labor rights & contract inquiries' } },
    ],
    familySupportNote: {
      bn: 'দুবাই বা আবুধাবি থেকে দেশের বাড়িতে প্রবীণদের স্বাস্থ্যসেবা বা স্থানীয় কাজের সহায়তার জন্য প্রাইভেট ফ্যামিলি সাপোর্ট ব্যবহার করুন।',
      en: 'Request private coordination for parents’ healthcare or local home services back in Bangladesh.',
    },
    isSample: true,
  },
  {
    code: 'qa',
    iso: 'QA',
    regionKey: 'middle_east',
    name: { bn: 'কাতার', en: 'Qatar' },
    region: { bn: 'মধ্যপ্রাচ্য', en: 'Middle East' },
    currencyCode: 'QAR',
    emergencyNumber: '999 (Unified Emergency)',
    overview: {
      bn: 'দোহা, আল ওয়াকরাহ, আল খোর ও লুসাইলে বসবাসরত বাংলাদেশি প্রবাসীদের জন্য সমন্বিত ভিসা, QID, রেমিট্যান্স ও পারিবারিক সহায়তা নির্দেশিকা।',
      en: 'Informational overview for Bangladeshis living and working in Doha, Al Wakrah, Al Khor, and Lusail covering QID, contracts, and remittances.',
    },
    passportGuide: {
      bn: 'কাতার আইডি (QID) ও পাসপোর্ট নবায়নের জন্য প্রয়োজনীয় নথিপত্র আগেই প্রস্তুত রাখুন এবং মেয়াদ ৬ মাস থাকতেই আবেদন শুরু করুন।',
      en: 'Prepare QID copy and passport details well before renewal deadlines—start at least 6 months prior to expiry.',
    },
    visaGuide: {
      bn: 'কর্মসংস্থান চুক্তি, নিয়োগকর্তা পরিবর্তন, ফ্যামিলি রেসিডেন্সি ও ভিজিট ভিসার নিয়মাবলি কাতারের অফিসিয়াল Metrash2 ও শ্রম মন্ত্রণালয়ের পোর্টাল থেকে নিশ্চিত হন।',
      en: 'Verify employment contracts, employer transfers, family residency eligibility, and visit visas strictly through official Qatar MOI/Metrash2 and ADLSA portals.',
    },
    remittanceGuide: {
      bn: 'কাতার সেন্ট্রাল ব্যাংক অনুমোদিত ব্যাংক ও এক্সচেঞ্জ হাউসের মাধ্যমে রেমিট্যান্স পাঠান এবং প্রতিটি রসিদ সংরক্ষণ করুন।',
      en: 'Transfer funds via Qatar Central Bank-regulated banks and exchange houses and keep official receipts.',
    },
    jobSkillGuide: {
      bn: 'আতিথেয়তা, লজিস্টিকস, ফ্যাসিলিটি ম্যানেজমেন্ট ও প্রকৌশল খাতে আন্তর্জাতিক নিরাপত্তা ও দক্ষতা সনদ অর্জন করুন।',
      en: 'Build recognized certifications across logistics, hospitality, safety, and engineering sectors.',
    },
    travelGuide: {
      bn: 'ছুটিতে দেশে ফেরার আগে QID মেয়াদ, Metrash2 স্ট্যাটাস ও অনুমোদিত ছুটিপত্র সংরক্ষণ করুন।',
      en: 'Confirm QID validity, Metrash2 status, and employer leave documentation before traveling.',
    },
    communityTip: {
      bn: 'দোহায় বাংলাদেশি কমিউনিটি স্কুল ও সাংস্কৃতিক ফোরামের সাথে যুক্ত থাকুন।',
      en: 'Stay connected with Bangladeshi community schools, professional societies, and welfare forums in Doha.',
    },
    visaTypes: [
      { bn: 'ওয়ার্ক রেসিডেন্স পারমিট ও QID', en: 'Work Residence Permit & QID' },
      { bn: 'ফ্যামিলি রেসিডেন্সি ও ফ্যামিলি ভিজিট ভিসা', en: 'Family Residency & Visit Visa' },
      { bn: 'হায়া (Hayya) ভিজিটর ও বিজনেস এন্ট্রি পারমিট', en: 'Hayya Visitor & Business Entry Permits' },
    ],
    documentChecklist: [
      { bn: 'মূল পাসপোর্ট ও বৈধ কাতার আইডি (QID)', en: 'Original passport & valid Qatar ID (QID)' },
      { bn: 'শ্রম মন্ত্রণালয়ে নিবন্ধিত চাকরির চুক্তিপত্রের কপি', en: 'Ministry-registered employment contract copy' },
      { bn: 'হামাদ হেলথ কার্ড (Health Card) ও বীমা বিবরণ', en: 'Hamad Health Card & insurance details' },
      { bn: 'সত্যায়িত শিক্ষাগত/কারিগরি সনদ ও বাংলাদেশি এনআইডি কপি', en: 'Attested diplomas & Bangladesh NID copy' },
      { bn: 'Metrash2 অ্যাকাউন্ট ও স্থানীয় ঠিকানা (National Address)', en: 'Active Metrash2 registration & National Address' },
      { bn: 'ব্যাংক অ্যাকাউন্ট (WPS) ও জরুরি পারিবারিক যোগাযোগ', en: 'WPS bank account details & Bangladesh emergency contacts' },
    ],
    remittanceChannels: [
      { bn: 'কাতার সেন্ট্রাল ব্যাংক অনুমোদিত এক্সচেঞ্জ (Al Fardan, Alfardan, Al Zaman, City Exchange)', en: 'QCB-regulated exchange houses (Al Fardan, Al Zaman, City Exchange)' },
      { bn: 'কাতার ব্যাংক মোবাইল অ্যাপ ও অনুমোদিত ডিজিটাল রেমিট্যান্স (Ooredoo Money ইত্যাদি)', en: 'Regulated Qatari bank apps and licensed mobile money services' },
    ],
    skillTips: [
      { bn: 'WPS (Wage Protection System) এর মাধ্যমে নির্ধারিত তারিখে বেতন প্রাপ্তি নিশ্চিত করুন', en: 'Verify monthly salary deposits through Qatar’s Wage Protection System (WPS)' },
      { bn: 'হসপিটালিটি ও সেফটি (NEBOSH/IOSH) সনদ বেতন ও পদোন্নতিতে সহায়ক', en: 'Safety (IOSH/NEBOSH) and hospitality service credentials expand career options' },
    ],
    emergencyContacts: [
      { label: { bn: 'কাতার একক জরুরি নম্বর', en: 'Qatar Unified Emergency' }, number: '999', note: { bn: 'পুলিশ, অ্যাম্বুলেন্স ও ফায়ার সার্ভিস', en: 'Police, ambulance & fire' } },
      { label: { bn: 'শ্রম মন্ত্রণালয় হটলাইন (MOL)', en: 'Ministry of Labour Hotline' }, number: '16008', note: { bn: 'শ্রম ও চুক্তি সংক্রান্ত সহায়তা', en: 'Employment & wage inquiries' } },
    ],
    familySupportNote: {
      bn: 'দোহা বা আল খোর থেকে দেশে থাকা পরিবারের যেকোনো স্থানীয় প্রয়োজনে প্রাইভেট ফ্যামিলি সাপোর্ট ও GRAMVERSE ব্যবহার করুন।',
      en: 'Connect with private family assistance and GRAMVERSE district services for relatives in Bangladesh.',
    },
    isSample: true,
  },
  {
    code: 'my',
    iso: 'MY',
    regionKey: 'southeast_asia',
    name: { bn: 'মালয়েশিয়া', en: 'Malaysia' },
    region: { bn: 'দক্ষিণ-পূর্ব এশিয়া', en: 'Southeast Asia' },
    currencyCode: 'MYR',
    emergencyNumber: '999 (Emergency)',
    overview: {
      bn: 'কুয়ালালামপুর, সেলাঙ্গর, পেনাং ও জোহর বারুতে অবস্থানরত বাংলাদেশি কর্মী ও শিক্ষার্থীদের জন্য ভিসা, পাসপোর্ট ও রেমিট্যান্স সহায়তা ভান্ডার।',
      en: 'Informational hub for Bangladeshi workers and university students across Kuala Lumpur, Selangor, Penang, and Johor Bahru.',
    },
    passportGuide: {
      bn: 'ওয়ার্ক পারমিট (PLKS) বা স্টুডেন্ট পাসের সাথে পাসপোর্টের তথ্যের সামঞ্জস্য নিশ্চিত করে নবায়ন প্রক্রিয়া অনুসরণ করুন।',
      en: 'Keep passport details synchronized with your employment pass (PLKS/EP) or student pass when renewing.',
    },
    visaGuide: {
      bn: 'ওয়ার্ক পারমিট নবায়ন, ভিসা স্টিকার, e-Pass ও স্টুডেন্ট পাস (EMGS) সংক্রান্ত তথ্য কেবল অফিসিয়াল মালয়েশীয় অভিবাসন চ্যানেলে যাচাই করুন।',
      en: 'Verify employment pass renewals, PLKS status, and EMGS student visa updates exclusively through official Malaysian immigration channels.',
    },
    remittanceGuide: {
      bn: 'ব্যাংক নেগারা (BNM) অনুমোদিত মানি সার্ভিস অপারেটর ও ব্যাংকের মাধ্যমে দেশে রেমিট্যান্স পাঠান।',
      en: 'Send remittances through Bank Negara Malaysia (BNM)-licensed money service operators and banks.',
    },
    jobSkillGuide: {
      bn: 'সুরক্ষিত কর্মপরিবেশ, লিখিত নিয়োগপত্র, মৌলিক মালয় (Bahasa Melayu) ও ইংরেজি দক্ষতা এবং কারিগরি প্রশিক্ষণ সম্পর্কে সচেতন থাকুন।',
      en: 'Maintain copies of written employment contracts, learn basic Bahasa Melayu/English, and explore technical upskilling.',
    },
    travelGuide: {
      bn: 'মালয়েশিয়া প্রবেশের আগে ডিজিটাল অ্যারাইভাল কার্ড (MDAC) এবং রিটার্ন টিকিট নিয়ম দেখে নিন।',
      en: 'Check current Malaysia Digital Arrival Card (MDAC) requirements and passport validity before travel.',
    },
    communityTip: {
      bn: 'কুয়ালালামপুর, সেলাঙ্গর ও পেনাং-এ শিক্ষার্থী অ্যাসোসিয়েশন এবং কর্মী কল্যাণ কমিউনিটির সাথে সংযুক্ত থাকুন।',
      en: 'Join campus Bangladeshi student societies and worker welfare networks in Klang Valley, Penang, and Johor.',
    },
    visaTypes: [
      { bn: 'টেম্পোরারি এমপ্লয়মেন্ট ভিজিট পাস (PLKS — উৎপাদন, নির্মাণ, কৃষি, সেবা)', en: 'Temporary Employment Visit Pass (PLKS)' },
      { bn: 'এমপ্লয়মেন্ট পাস (EP — দক্ষ পেশাজীবী ও প্রকৌশলী)', en: 'Employment Pass (EP — Skilled Professionals)' },
      { bn: 'স্টুডেন্ট পাস (EMGS — বিশ্ববিদ্যালয় ও কলেজ শিক্ষার্থী)', en: 'Student Pass via EMGS (Universities & Colleges)' },
    ],
    documentChecklist: [
      { bn: 'মূল পাসপোর্ট ও বৈধ ভিসা/PLKS/EP স্টিকারের রঙিন কপি', en: 'Original passport & valid PLKS/EP/Student Pass copy' },
      { bn: 'i-Kad (বিদেশি কর্মী/শিক্ষার্থী পরিচয়পত্র) ও নিয়োগকর্তার তথ্য', en: 'i-Kad identification card & employer contact sheet' },
      { bn: 'লিখিত চাকরির চুক্তিপত্র ও মাসিক বেতন স্লিপ (Payslip)', en: 'Signed employment contract & monthly payslips' },
      { bn: 'FOMEMA মেডিকেল ফিটনেস ক্লিয়ারেন্সের রেকর্ড', en: 'FOMEMA medical clearance records' },
      { bn: 'BMET স্মার্ট কার্ড ও বাংলাদেশি এনআইডি/জন্মনিবন্ধন কপি', en: 'BMET Smart Card & Bangladesh NID/birth certificate copies' },
      { bn: 'বৈধ মালয়েশীয় ব্যাংক অ্যাকাউন্ট ও জরুরি পারিবারিক নম্বর', en: 'Malaysian bank account & Bangladesh emergency contacts' },
    ],
    remittanceChannels: [
      { bn: 'ব্যাংক নেগারা অনুমোদিত রেমিট্যান্স অ্যাপ (Merchantrade Money, Ria, Western Union, Wise)', en: 'BNM-licensed remittance apps (Merchantrade Money, Ria, Wise, banks)' },
      { bn: 'মালয়েশীয় তফসিলি ব্যাংক (Maybank, CIMB, Public Bank) থেকে বাংলাদেশ ব্যাংক চ্যানেল', en: 'Licensed Malaysian banks (Maybank, CIMB, Public Bank) direct transfers' },
    ],
    skillTips: [
      { bn: 'কোনো দালাল বা অননুমোদিত মধ্যস্থতাকারীর হাতে মূল পাসপোর্ট বা অগ্রিম টাকা দেবেন না', en: 'Avoid unauthorized agents; verify any pass renewal directly through official employers/portals' },
      { bn: 'উৎপাদন ও নির্মাণ খাতে CIDB গ্রিন কার্ড ও সেফটি প্রশিক্ষণ বজায় রাখুন', en: 'Keep CIDB safety credentials current in construction and technical sectors' },
    ],
    emergencyContacts: [
      { label: { bn: 'মালয়েশিয়া জরুরি নম্বর (MERS)', en: 'Malaysia Emergency (MERS)' }, number: '999', note: { bn: 'পুলিশ, অ্যাম্বুলেন্স ও ফায়ার সার্ভিস', en: 'Police, medical & fire dispatch' } },
      { label: { bn: 'মালয়েশিয়া শ্রম বিভাগ (JTKSM)', en: 'Department of Labour Helpline' }, number: '03-8000 8000', note: { bn: 'সরকারি যোগাযোগ কেন্দ্র (MyGCC)', en: 'MyGCC general government inquiries' } },
    ],
    familySupportNote: {
      bn: 'মালয়েশিয়া থেকে দেশে থাকা পরিবারের জরুরি সেবা বা স্বাস্থ্য সমন্বয়ের জন্য প্রাইভেট ফ্যামিলি সাপোর্ট ব্যবহার করুন।',
      en: 'Use private Family Support to coordinate district services and family check-ins across Bangladesh.',
    },
    isSample: true,
  },
  {
    code: 'sg',
    iso: 'SG',
    regionKey: 'southeast_asia',
    name: { bn: 'সিঙ্গাপুর', en: 'Singapore' },
    region: { bn: 'দক্ষিণ-পূর্ব এশিয়া', en: 'Southeast Asia' },
    currencyCode: 'SGD',
    emergencyNumber: '999 (Police) · 995 (Ambulance / Fire)',
    overview: {
      bn: 'সিঙ্গাপুরে কর্মরত বাংলাদেশি প্রকৌশলী, নির্মাণ ও মেরিন কর্মী এবং শিক্ষার্থীদের জন্য ব্যবহারিক তথ্য, MOM পাস নির্দেশিকা ও নিরাপত্তা গাইড।',
      en: 'Guidance center for Bangladeshi engineers, marine and construction workforce, and students in Singapore.',
    },
    passportGuide: {
      bn: 'ওয়ার্ক পারমিট, S Pass বা EP কার্ডের সাথে সমন্বয় রেখে মেয়াদ শেষ হওয়ার ৬ মাস আগে পাসপোর্ট নবায়ন করুন এবং MOM রেকর্ড আপডেট নিশ্চিত করুন।',
      en: 'Renew passports at least 6 months prior to expiry and ensure your employer updates MOM pass records promptly.',
    },
    visaGuide: {
      bn: 'Work Permit, S Pass, Employment Pass ও নিয়োগকর্তার নিয়মাবলি সিঙ্গাপুরের Ministry of Manpower (MOM) এর অফিসিয়াল পোর্টালে যাচাই করুন।',
      en: 'Always confirm Work Permit, S Pass, and Employment Pass rights directly through official Singapore Ministry of Manpower (MOM) resources.',
    },
    remittanceGuide: {
      bn: 'MAS-নিয়ন্ত্রিত ব্যাংক ও লাইসেন্সপ্রাপ্ত রেমিট্যান্স অ্যাপের মাধ্যমে দ্রুত ও বৈধভাবে টাকা পাঠান।',
      en: 'Use MAS-licensed banks and regulated digital remittance providers for fast, documented transfers.',
    },
    jobSkillGuide: {
      bn: 'নিরাপত্তা প্রশিক্ষণ সনদ (BCA CoreTrade / Safety Courses) ও কারিগরি আপগ্রেডেশন কোর্স দীর্ঘমেয়াদী ক্যারিয়ারে অত্যন্ত সহায়ক।',
      en: 'BCA CoreTrade upgrades, workplace safety certifications, and technical trade courses strengthen long-term career pathways.',
    },
    travelGuide: {
      bn: 'ভ্রমণের আগে SG Arrival Card (অনলাইনে বিনামূল্যে) এবং বৈধ পাসপোর্ট ও ওয়ার্ক পাস নিশ্চিত করুন।',
      en: 'Complete the free SG Arrival Card within 3 days before arrival and carry valid pass credentials.',
    },
    communityTip: {
      bn: 'সিঙ্গাপুরে সাপ্তাহিক ছুটির দিনে কমিউনিটি পাঠচক্র, স্বাস্থ্য সচেতনতা ও দক্ষতা কর্মশালায় অংশ নিন।',
      en: 'Participate in weekend wellness sessions, reading circles, and skills workshops across Singapore.',
    },
    visaTypes: [
      { bn: 'ওয়ার্ক পারমিট (নির্মাণ, মেরিন শিপইয়ার্ড, প্রসেস ও ম্যানুফ্যাকচারিং)', en: 'Work Permit (Construction, Marine, Process & Manufacturing)' },
      { bn: 'এস পাস (S Pass — মধ্যম স্তরের দক্ষ কর্মী ও টেকনিশিয়ান)', en: 'S Pass (Mid-level Skilled Staff & Technicians)' },
      { bn: 'এমপ্লয়মেন্ট পাস (EP — প্রকৌশলী, আইটি ও পেশাজীবী)', en: 'Employment Pass (EP — Engineers, IT & Professionals)' },
    ],
    documentChecklist: [
      { bn: 'মূল পাসপোর্ট (৬+ মাস মেয়াদ) ও ডিজিটাল কপি', en: 'Original passport (6+ months validity) & digital copy' },
      { bn: 'বৈধ MOM Work Permit / S Pass / EP কার্ড ও SGWorkPass অ্যাপ', en: 'Valid MOM Work Pass card & SGWorkPass verification' },
      { bn: 'লিখিত ইন-প্রিন্সিপাল অ্যাপ্রুভাল (IPA) ও Key Employment Terms (KETs)', en: 'In-Principle Approval (IPA) letter & Key Employment Terms (KETs)' },
      { bn: 'BCA স্কিল সনদ ও ওয়ার্কপ্লেস সেফটি (WSH) কার্ডসমূহ', en: 'BCA trade certificates & Workplace Safety (WSH) cards' },
      { bn: 'মাসিক আইটেমাইজড পে-স্লিপ (Itemised Payslips) সংরক্ষণ', en: 'Monthly itemised payslips archive' },
      { bn: 'ডরমিটরি বা আবাসন ঠিকানা ও বাংলাদেশের জরুরি পারিবারিক নম্বর', en: 'Registered residence address & Bangladesh emergency contacts' },
    ],
    remittanceChannels: [
      { bn: 'MAS-নিয়ন্ত্রিত ব্যাংক (DBS, POSB, OCBC, UOB) ও অনুমোদিত অ্যাপ', en: 'MAS-licensed banks (DBS/POSB, OCBC, UOB) & digital corridors' },
      { bn: 'লাইসেন্সপ্রাপ্ত রেমিট্যান্স অপারেটর (Singtel Dash, Mustafa, Wise, Agrani Exchange)', en: 'Regulated remitters (Singtel Dash, Wise, licensed exchange counters)' },
    ],
    skillTips: [
      { bn: 'R1 Higher-Skilled স্ট্যাটাস (BCA CoreTrade / Multi-Skilling) অর্জন করলে চাকরির সুযোগ ও মেয়াদ বাড়ে', en: 'Pursuing BCA CoreTrade / Multi-Skilling toward R1 higher-skilled status improves stability and wages' },
      { bn: 'বেতন, ছুটি বা কর্মক্ষেত্রের আঘাত সংক্রান্ত অধিকার MOM ও TADM এর অফিসিয়াল নির্দেশিকায় জেনে নিন', en: 'Know your legal salary, rest-day, and workplace injury protections via MOM & TADM' },
    ],
    emergencyContacts: [
      { label: { bn: 'সিঙ্গাপুর পুলিশ', en: 'Singapore Police' }, number: '999', note: { bn: 'জরুরি পুলিশ সহায়তা', en: 'Police emergencies' } },
      { label: { bn: 'অ্যাম্বুলেন্স ও ফায়ার (SCDF)', en: 'Ambulance & Fire (SCDF)' }, number: '995', note: { bn: 'চিকিৎসা ও অগ্নি জরুরি সেবা', en: 'Medical & fire emergencies' } },
      { label: { bn: 'MOM হেল্পলাইন (কর্মী সহায়তা)', en: 'MOM Worker Helpline' }, number: '6438 5122', note: { bn: 'পাস, বেতন ও কর্মক্ষেত্র জিজ্ঞাসা', en: 'Work pass & employment inquiries' } },
    ],
    familySupportNote: {
      bn: 'সিঙ্গাপুর থেকে বাংলাদেশে থাকা পরিবারের স্বাস্থ্য, শিক্ষা ও স্থানীয় সেবা সমন্বয়ে প্রাইভেট ফ্যামিলি সাপোর্ট ব্যবহার করুন।',
      en: 'Coordinate private assistance for parents and family members across Bangladesh districts.',
    },
    isSample: true,
  },
  {
    code: 'uk',
    iso: 'GB',
    regionKey: 'europe',
    name: { bn: 'যুক্তরাজ্য (UK)', en: 'United Kingdom (UK)' },
    region: { bn: 'ইউরোপ', en: 'Europe' },
    currencyCode: 'GBP',
    emergencyNumber: '999 (Emergency) · 111 (NHS Non-Emergency)',
    overview: {
      bn: 'লন্ডন, বার্মিংহাম, ম্যানচেস্টার ও স্কটল্যান্ডে বসবাসরত বাংলাদেশি পরিবার, শিক্ষার্থী ও পেশাজীবীদের জন্য সমন্বিত তথ্য কেন্দ্র।',
      en: 'Resource hub for Bangladeshi families, university students, and skilled professionals across London, Birmingham, Manchester, and Scotland.',
    },
    passportGuide: {
      bn: 'ই-পাসপোর্ট নবায়ন, No Visa Required (NVR) সিল এবং জন্মনিবন্ধন সেবার জন্য অফিসিয়াল হাই কমিশন অ্যাপয়েন্টমেন্ট বিধি অনুসরণ করুন।',
      en: 'Review official High Commission guidance for e-Passport renewal, No Visa Required (NVR) endorsements, and birth registration.',
    },
    visaGuide: {
      bn: 'স্টুডেন্ট রুট, গ্র্যাজুয়েট ভিসা, স্কিলড ওয়ার্কার ভিসা এবং UK eVisa ডিজিটাল স্ট্যাটাস যাচাই করতে কেবল GOV.UK অফিসিয়াল গাইড অনুসরণ করুন।',
      en: 'Verify Student Route, Graduate Visa, Skilled Worker, and UK eVisa digital immigration rules exclusively on official GOV.UK resources.',
    },
    remittanceGuide: {
      bn: 'FCA-নিয়ন্ত্রিত ব্যাংক ও ডিজিটাল মানি ট্রান্সফার সেবার মাধ্যমে দেশে নিরাপদ রেমিট্যান্স পাঠান।',
      en: 'Compare FCA-regulated banks and licensed transfer providers for transparent exchange rates and fees.',
    },
    jobSkillGuide: {
      bn: 'এনআই (National Insurance) নম্বর, ইউকে-স্ট্যান্ডার্ড সিভি এবং পেশাগত নিবন্ধন (NHS/GMC/NMC/ইঞ্জিনিয়ারিং) সম্পর্কে প্রস্তুতি নিন।',
      en: 'Prepare UK-standard CVs, National Insurance registration, and sector-specific licensing checklists (NHS, engineering, finance).',
    },
    travelGuide: {
      bn: 'ভ্রমণের আগে UKVI অ্যাকাউন্টে eVisa শেয়ার কোড ও বর্তমান পাসপোর্ট সঠিকভাবে লিংক করা আছে কি না নিশ্চিত করুন।',
      en: 'Confirm your UKVI eVisa digital status is linked to your current passport before international travel.',
    },
    communityTip: {
      bn: 'ইস্ট লন্ডন, বার্মিংহাম ও ম্যানচেস্টারে বাংলা ভাষা স্কুল, ছাত্র সংগঠন ও কমিউনিটি কল্যাণ কেন্দ্র রয়েছে।',
      en: 'Explore Bangla heritage schools, university societies, and local welfare centers across UK cities.',
    },
    visaTypes: [
      { bn: 'স্টুডেন্ট রুট ও গ্র্যাজুয়েট (PSW) ভিসা', en: 'Student Route & Graduate (Post-Study) Visa' },
      { bn: 'স্কিলড ওয়ার্কার ও হেলথ অ্যান্ড কেয়ার ওয়ার্কার ভিসা', en: 'Skilled Worker & Health and Care Worker Visa' },
      { bn: 'ফ্যামিলি / স্পাউস ভিসা ও ইন্ডিফিনিট লিভ টু রিমেইন (ILR)', en: 'Family / Spouse Route & ILR Settlement' },
    ],
    documentChecklist: [
      { bn: 'বৈধ পাসপোর্ট ও UKVI eVisa ডিজিটাল স্ট্যাটাস লিংক', en: 'Valid passport linked to your UKVI eVisa account' },
      { bn: 'ন্যাশনাল ইন্স্যুরেন্স (NI) নম্বর ও Right to Work শেয়ার কোড', en: 'National Insurance (NI) number & Right to Work share code' },
      { bn: 'জিপি (NHS GP) নিবন্ধন ও ঠিকানার প্রমাণপত্র (Council Tax / Bank Statement)', en: 'NHS GP registration & UK proof of address' },
      { bn: 'বিশ্ববিদ্যালয় CAS/ছাত্রপত্র বা নিয়োগকর্তার CoS নথি', en: 'University enrollment letter (CAS) or employer CoS record' },
      { bn: 'NVR সিল বা বাংলাদেশি দ্বৈত নাগরিকত্ব/পাসপোর্ট নথি (প্রযোজ্য ক্ষেত্রে)', en: 'NVR endorsement or dual-nationality documentation (if applicable)' },
      { bn: 'জরুরি পারিবারিক যোগাযোগ ও ইউকে ব্যাংক অ্যাকাউন্ট তথ্য', en: 'UK banking records & Bangladesh emergency family contacts' },
    ],
    remittanceChannels: [
      { bn: 'FCA-নিয়ন্ত্রিত ডিজিটাল মানি ট্রান্সফার (Wise, Remitly, TapTap Send, WorldRemit)', en: 'FCA-regulated digital remitters (Wise, Remitly, Taptap Send, WorldRemit)' },
      { bn: 'ইউকে হাই-স্ট্রিট ব্যাংক ও সোনালী ব্যাংক (ইউকে) অনুমোদিত চ্যানেল', en: 'UK high-street banks and regulated Bangladesh bank corridors' },
    ],
    skillTips: [
      { bn: 'শিক্ষার্থীরা টার্ম-টাইমে ভিসার অনুমোদিত ঘণ্টা সীমা কঠোরভাবে মেনে চলুন', en: 'International students must strictly adhere to term-time work-hour caps' },
      { bn: 'ইউকে-স্টাইল ২ পাতার সিভি (ছবি ও জন্মতারিখ ছাড়া) এবং STAR পদ্ধতিতে ইন্টারভিউ প্রস্তুতি নিন', en: 'Use a clean 2-page UK CV format and prepare competency interviews with STAR examples' },
    ],
    emergencyContacts: [
      { label: { bn: 'ইউকে জরুরি সেবা', en: 'UK Emergency Services' }, number: '999', note: { bn: 'পুলিশ, অ্যাম্বুলেন্স, ফায়ার', en: 'Police, ambulance & fire' } },
      { label: { bn: 'NHS অ-জরুরি চিকিৎসা পরামর্শ', en: 'NHS Non-Emergency Medical' }, number: '111', note: { bn: '২৪ ঘণ্টা চিকিৎসা দিকনির্দেশনা', en: '24/7 urgent health guidance' } },
      { label: { bn: 'পুলিশ অ-জরুরি নম্বর', en: 'Police Non-Emergency' }, number: '101', note: { bn: 'জরুরি নয় এমন পুলিশ রিপোর্ট', en: 'Non-urgent police reporting' } },
    ],
    familySupportNote: {
      bn: 'যুক্তরাজ্য থেকে সিলেট, ঢাকা বা বাংলাদেশের যেকোনো জেলায় পরিবারের সহায়তার জন্য প্রাইভেট ফ্যামিলি সাপোর্ট ব্যবহার করুন।',
      en: 'Arrange trusted local family assistance or health checkups back home in Bangladesh privately.',
    },
    isSample: true,
  },
  {
    code: 'usa',
    iso: 'US',
    regionKey: 'north_america',
    name: { bn: 'যুক্তরাষ্ট্র (USA)', en: 'United States (USA)' },
    region: { bn: 'উত্তর আমেরিকা', en: 'North America' },
    currencyCode: 'USD',
    emergencyNumber: '911 (Police / Fire / Medical)',
    overview: {
      bn: 'নিউ ইয়র্ক, টেক্সাস, ক্যালিফোর্নিয়া, ভার্জিনিয়া ও মিশিগানসহ আমেরিকাজুড়ে বাংলাদেশি শিক্ষার্থী, গবেষক ও পরিবারের জন্য নির্দেশিকা।',
      en: 'Informational guide for Bangladeshi students, researchers, and families across New York, Texas, California, Virginia, and Michigan.',
    },
    passportGuide: {
      bn: 'ই-পাসপোর্ট নবায়ন, NVR স্টিকার ও পাওয়ার অব অ্যাটর্নি সত্যায়নের প্রয়োজনীয় কাগজপত্র ও স্টেট জুরিসডিকশন আগেই যাচাই করুন।',
      en: 'Prepare notarized copies, residency proof, and confirm your state jurisdiction before passport, NVR, or Power of Attorney appointments.',
    },
    visaGuide: {
      bn: 'F-1, OPT/STEM-OPT, H-1B এবং গ্রিন কার্ড সংক্রান্ত যেকোনো সিদ্ধান্তের জন্য USCIS অফিসিয়াল নির্দেশিকা বা নিবন্ধিত অ্যাটর্নির পরামর্শ নিন।',
      en: 'Consult official USCIS resources, university DSOs, or licensed immigration attorneys for F-1, OPT, H-1B, or permanent residency questions.',
    },
    remittanceGuide: {
      bn: 'যুক্তরাষ্ট্রের অনুমোদিত ব্যাংক ওয়্যার ও নিয়ন্ত্রিত ডিজিটাল রেমিট্যান্স প্ল্যাটফর্ম ব্যবহার করুন।',
      en: 'Use regulated US banks or FinCEN-registered remittance platforms with clear fee disclosures.',
    },
    jobSkillGuide: {
      bn: 'বিশ্ববিদ্যালয়ের ক্যারিয়ার সেন্টার, স্টেট লাইসেন্সিং, ক্রেডেনশিয়াল ইভ্যালুয়েশন (WES) এবং প্রবাসী মেন্টরশিপ নেটওয়ার্কের সহায়তা নিন।',
      en: 'Leverage university career offices, credential evaluation (WES), state licensing guides, and diaspora mentorship circles.',
    },
    travelGuide: {
      bn: 'আন্তর্জাতিক ভ্রমণের আগে I-20 ট্রাভেল সিগনেচার, I-94 রেকর্ড এবং বৈধ ভিসা স্ট্যাম্প পরীক্ষা করুন।',
      en: 'Students and visa holders should verify I-20 travel signatures, I-94 status, and visa validity prior to departing the US.',
    },
    communityTip: {
      bn: 'নিউ ইয়র্ক, ডালাস, হিউস্টন, লস অ্যাঞ্জেলেস ও ডেট্রয়েটে সক্রিয় বাংলাদেশি পেশাজীবী ও সাংস্কৃতিক সংগঠন রয়েছে।',
      en: 'Engage with regional Bangladeshi associations, university chapters, and professional networks nationwide.',
    },
    visaTypes: [
      { bn: 'F-1 / J-1 শিক্ষার্থী ও গবেষক ভিসা (CPT / OPT / STEM-OPT)', en: 'F-1 / J-1 Student & Exchange Visitor (CPT / OPT)' },
      { bn: 'H-1B / O-1 / L-1 পেশাগত কর্মসংস্থান ভিসা', en: 'H-1B / O-1 / L-1 Specialty Occupation Visas' },
      { bn: 'পারিবারিক ও কর্মসংস্থানভিত্তিক স্থায়ী রেসিডেন্সি (Green Card)', en: 'Family & Employment-Based Permanent Residency' },
    ],
    documentChecklist: [
      { bn: 'মূল পাসপোর্ট, বৈধ ভিসা স্ট্যাম্প ও সর্বশেষ I-94 প্রিন্টআউট', en: 'Original passport, visa stamp & latest I-94 record' },
      { bn: 'I-20 / DS-2019 / I-797 অ্যাপ্রুভাল নোটিশ বা গ্রিন কার্ড কপি', en: 'I-20 / DS-2019 / I-797 Approval Notice or Green Card copy' },
      { bn: 'সোশ্যাল সিকিউরিটি কার্ড (SSN) ও স্টেট আইডি / ড্রাইভিং লাইসেন্স', en: 'Social Security Number (SSN) & State ID / Driver License' },
      { bn: 'স্বাস্থ্য বীমা কার্ড ও বার্ষিক ট্যাক্স ফাইলিং (W-2 / 1042-S) কপি', en: 'US health insurance card & tax filing records (W-2 / 1042-S)' },
      { bn: 'NVR সিল বা বাংলাদেশি এনআইডি/পাসপোর্টের নিরাপদ স্ক্যান', en: 'NVR endorsement & encrypted Bangladesh NID/passport scans' },
      { bn: 'পাওয়ার অব অ্যাটর্নি বা জরুরি পারিবারিক যোগাযোগ তালিকা', en: 'Emergency family contacts & estate/POA documents if needed' },
    ],
    remittanceChannels: [
      { bn: 'লাইসেন্সপ্রাপ্ত ডিজিটাল রেমিট্যান্স (Remitly, Wise, Xoom, Taptap Send, Ria)', en: 'Licensed US remittance apps (Remitly, Wise, Xoom, Taptap Send, Ria)' },
      { bn: 'মার্কিন ব্যাংক থেকে সরাসরি SWIFT ওয়্যার ট্রান্সফার', en: 'Direct SWIFT bank wire transfers to Bangladesh bank accounts' },
    ],
    skillTips: [
      { bn: 'F-1 শিক্ষার্থীরা ক্যাম্পাসের বাইরে কাজের আগে অবশ্যই DSO অনুমোদিত CPT/OPT নিশ্চিত করুন', en: 'F-1 students must secure authorized CPT/OPT before any off-campus employment' },
      { bn: 'বাংলাদেশি ডিগ্রি মার্কিন মানদণ্ডে মূল্যায়নের জন্য NACES/WES ইভ্যালুয়েশন কাজে লাগে', en: 'Use NACES/WES credential evaluations when applying for US licensing or graduate roles' },
    ],
    emergencyContacts: [
      { label: { bn: 'যুক্তরাষ্ট্র জরুরি সেবা', en: 'US Emergency Services' }, number: '911', note: { bn: 'পুলিশ, ফায়ার ও অ্যাম্বুলেন্স', en: 'Police, fire & medical emergencies' } },
      { label: { bn: 'মানসিক স্বাস্থ্য ও সংকট হেল্পলাইন', en: 'Suicide & Crisis Lifeline' }, number: '988', note: { bn: '২৪/৭ গোপনীয় সহায়তা', en: '24/7 free confidential support' } },
    ],
    familySupportNote: {
      bn: 'আমেরিকা থেকে বাংলাদেশের বাড়িতে প্রবীণদের স্বাস্থ্যসেবা বা স্থানীয় কাজের সমন্বয়ের জন্য প্রাইভেট ফ্যামিলি সাপোর্ট ব্যবহার করুন।',
      en: 'Privately coordinate local services and health checkups for family members in Bangladesh.',
    },
    isSample: true,
  },
  {
    code: 'it',
    iso: 'IT',
    regionKey: 'europe',
    name: { bn: 'ইতালি', en: 'Italy' },
    region: { bn: 'ইউরোপ', en: 'Europe' },
    currencyCode: 'EUR',
    emergencyNumber: '112 (EU Unified Emergency)',
    overview: {
      bn: 'রোম, মিলান, ভেনিস ও নেপলসে বসবাসরত বাংলাদেশি প্রবাসী পরিবার, ব্যবসায়ী ও শিক্ষার্থীদের জন্য রেসিডেন্স পারমিট, কাজ ও রেমিট্যান্স নির্দেশিকা।',
      en: 'Informational hub for Bangladeshi families, small-business owners, and students across Rome, Milan, Venice, and Naples.',
    },
    passportGuide: {
      bn: 'পেরমেসো দি সোজর্নো (Permesso di Soggiorno) ও পাসপোর্টের মেয়াদ একসাথে খেয়াল রাখুন এবং সময়মতো অফিসিয়াল অ্যাপয়েন্টমেন্ট নিন।',
      en: 'Track Permesso di Soggiorno and passport validity together and book official consular appointments early.',
    },
    visaGuide: {
      bn: 'রেসিডেন্স পারমিট নবায়ন, Decreto Flussi ওয়ার্ক পারমিট, পারিবারিক পুনর্মিলন এবং শেনজেন ভ্রমণ নিয়ম কেবল অফিসিয়াল ইতালীয় কর্তৃপক্ষের মাধ্যমে যাচাই করুন।',
      en: 'Confirm residence permit renewals, Decreto Flussi work permits, family reunification, and Schengen rules through official Italian authorities.',
    },
    remittanceGuide: {
      bn: 'ইইউ-নিয়ন্ত্রিত ব্যাংক ও অনুমোদিত রেমিট্যান্স প্রতিষ্ঠানের মাধ্যমে দেশে অর্থ পাঠান এবং রসিদ রাখুন।',
      en: 'Use EU-regulated banks and licensed money transfer services with transparent receipts.',
    },
    jobSkillGuide: {
      bn: 'ইতালীয় ভাষা দক্ষতা (A2/B1), কোডিচে ফিসকালে (Codice Fiscale), SPID ডিজিটাল আইডি ও স্থানীয় ভোকেশনাল কোর্স কর্মসংস্থানে সহায়ক।',
      en: 'Italian language proficiency (A2/B1), Codice Fiscale, SPID digital ID, and local vocational courses widen job prospects.',
    },
    travelGuide: {
      bn: 'নবায়ন রসিদ (Ricevuta) নিয়ে ভ্রমণের শর্তাবলি (সরাসরি ফ্লাইট বনাম শেনজেন ট্রানজিট) যাত্রার আগে এয়ারলাইন ও অভিবাসন বিধি অনুযায়ী যাচাই করুন।',
      en: 'Verify direct-flight vs. Schengen transit rules carefully before traveling with a residence permit renewal receipt (Ricevuta).',
    },
    communityTip: {
      bn: 'রোম, মিলান ও ভেনিসে বাংলা কমিউনিটি অ্যাসোসিয়েশন এবং ভাষা সহায়তা কেন্দ্রগুলো নতুন প্রবাসীদের দিকনির্দেশনা দেয়।',
      en: 'Local associations in Rome, Milan, and Venice offer Italian language orientation and newcomer community support.',
    },
    visaTypes: [
      { bn: 'পেরমেসো দি সোজর্নো (কর্মসংস্থান ও স্বনির্ভর ব্যবসা)', en: 'Permesso di Soggiorno (Employment & Self-Employment)' },
      { bn: 'পারিবারিক পুনর্মিলন ভিসা (Ricongiungimento Familiare)', en: 'Family Reunification Permit' },
      { bn: 'ইইউ লং-টার্ম রেসিডেন্সি ও স্টুডেন্ট পারমিট', en: 'EU Long-Term Residency & Student Permit' },
    ],
    documentChecklist: [
      { bn: 'মূল পাসপোর্ট ও বৈধ পেরমেসো দি সোজর্নো (বা Ricevuta রসিদ)', en: 'Original passport & valid Permesso di Soggiorno (or Ricevuta)' },
      { bn: 'কোডিচে ফিসকালে (Codice Fiscale) ও Carta d’Identità', en: 'Codice Fiscale tax code & Italian ID card (CIE)' },
      { bn: 'তেসেরা সানিতারিয়া (Tessera Sanitaria — স্বাস্থ্য কার্ড)', en: 'Tessera Sanitaria (Italian national health card)' },
      { bn: 'চাকরির চুক্তিপত্র (Contratto di Lavoro) ও Busta Paga (বেতন স্লিপ)', en: 'Employment contract & recent Busta Paga payslips' },
      { bn: 'আবাসন নিবন্ধন (Certificato di Residenza) ও SPID লগইন', en: 'Municipal residency certificate & SPID digital identity' },
      { bn: 'বাংলাদেশি এনআইডি ও জরুরি পারিবারিক যোগাযোগ তালিকা', en: 'Bangladesh NID copy & emergency family contact numbers' },
    ],
    remittanceChannels: [
      { bn: 'ইইউ-নিয়ন্ত্রিত ডিজিটাল রেমিট্যান্স (Wise, Remitly, Taptap Send, Ria, Western Union)', en: 'EU-licensed digital remitters (Wise, Remitly, Taptap Send, Ria)' },
      { bn: 'ইতালীয় ব্যাংক (Intesa Sanpaolo, UniCredit, Poste Italiane) থেকে ব্যাংক ট্রান্সফার', en: 'Italian bank / Poste Italiane regulated wire transfers' },
    ],
    skillTips: [
      { bn: 'দীর্ঘমেয়াদী ইইউ পারমিট ও ভালো চাকরির জন্য সরকারি CPIA কেন্দ্রে বিনামূল্যে/স্বল্পমূল্যে ইতালীয় ভাষা (A2/B1) শিখুন', en: 'Enroll in public CPIA centers for affordable Italian language (A2/B1) certification' },
      { bn: 'CAF ও Patronato অফিসের মাধ্যমে ট্যাক্স (ISEE/730) ও পারমিট আবেদন সঠিকভাবে সম্পন্ন করুন', en: 'Use accredited CAF and Patronato desks for ISEE, tax returns, and administrative forms' },
    ],
    emergencyContacts: [
      { label: { bn: 'ইতালি / ইইউ একক জরুরি নম্বর', en: 'Italy / EU Unified Emergency' }, number: '112', note: { bn: 'পুলিশ, কারাবিনিয়েই, অ্যাম্বুলেন্স, ফায়ার', en: 'Police, Carabinieri, medical & fire' } },
      { label: { bn: 'জরুরি চিকিৎসা (সরাসরি)', en: 'Medical Emergency (Direct)' }, number: '118', note: { bn: 'চিকিৎসা জরুরি সহায়তা', en: 'Direct medical dispatch' } },
    ],
    familySupportNote: {
      bn: 'রোম, মিলান বা ভেনিস থেকে বাংলাদেশে থাকা পরিবারের জরুরি স্থানীয় সেবা বা স্বাস্থ্যসেবার জন্য প্রাইভেট ফ্যামিলি সাপোর্ট ব্যবহার করুন।',
      en: 'Privately coordinate local services and health care for your relatives in Bangladesh.',
    },
    isSample: true,
  },
];

/**
 * Clearly labeled sample informational embassy/consulate listings.
 * Never claims government affiliation or fabricates official ministerial URLs.
 */
export const SAMPLE_EMBASSIES: EmbassyItem[] = [
  {
    id: 'emb-ksa-01',
    countryCode: 'ksa',
    missionName: { bn: 'বাংলাদেশ দূতাবাস, রিয়াদ (তথ্য প্রিভিউ)', en: 'Embassy of Bangladesh, Riyadh (Info Preview)' },
    city: { bn: 'রিয়াদ', en: 'Riyadh' },
    addressGuidance: {
      bn: 'ডিপ্লোম্যাটিক কোয়ার্টার, রিয়াদ — কনস্যুলার ও শ্রম কল্যাণ সেবার হালনাগাদ ঠিকানা ও অ্যাপয়েন্টমেন্ট অফিসিয়াল মিশন পোর্টালে যাচাই করুন।',
      en: 'Diplomatic Quarter, Riyadh — verify current consular and labor welfare hours via official mission channels.',
    },
    serviceHours: { bn: 'রবিবার – বৃহস্পতিবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Sunday – Thursday (Verify official schedule)' },
    helplineNote: { bn: 'সৌদি জরুরি নম্বর ৯১১; পাসপোর্ট ও কনস্যুলার সেবায় অফিসিয়াল অ্যাপয়েন্টমেন্ট নিশ্চিত করুন।', en: 'Saudi emergency line is 911; always confirm official appointment instructions before visiting.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট এনরোলমেন্ট ও নবায়ন', en: 'e-Passport enrollment & renewal' },
      { bn: 'শ্রম কল্যাণ ও আইনি সহায়তা উইং', en: 'Labor welfare & legal assistance wing' },
      { bn: 'জন্মনিবন্ধন, সত্যায়ন ও পাওয়ার অব অ্যাটর্নি', en: 'Birth registration, attestation & Power of Attorney' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-ksa-02',
    countryCode: 'ksa',
    missionName: { bn: 'বাংলাদেশ কনস্যুলেট জেনারেল, জেদ্দা (তথ্য প্রিভিউ)', en: 'Consulate General of Bangladesh, Jeddah (Info Preview)' },
    city: { bn: 'জেদ্দা (মক্কা, মদিনা ও পশ্চিমাঞ্চল)', en: 'Jeddah (Western Region)' },
    addressGuidance: {
      bn: 'জেদ্দা, মক্কা, মদিনা ও তায়েফ অঞ্চলের প্রবাসী ও হজ/উমরাহ যাত্রীদের কনস্যুলার সেবার জন্য অফিসিয়াল কনস্যুলেট বিজ্ঞপ্তি অনুসরণ করুন।',
      en: 'Serves Western Region including Jeddah, Makkah, Madinah, and Taif; verify counter timings via official notices.',
    },
    serviceHours: { bn: 'রবিবার – বৃহস্পতিবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Sunday – Thursday (Verify official schedule)' },
    helplineNote: { bn: 'স্বাধীন তথ্য নির্দেশিকা — সরকারি ওয়েবসাইটের বিকল্প নয়।', en: 'Independent informational reference — not affiliated with any government ministry.' },
    servicesList: [
      { bn: 'পাসপোর্ট নবায়ন ও ট্রাভেল পারমিট', en: 'Passport renewal & emergency travel permits' },
      { bn: 'হজ/উমরাহ ও শ্রম কল্যাণ ডেস্ক', en: 'Pilgrim & labor welfare coordination desk' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-uae-01',
    countryCode: 'uae',
    missionName: { bn: 'বাংলাদেশ দূতাবাস, আবুধাবি (তথ্য প্রিভিউ)', en: 'Embassy of Bangladesh, Abu Dhabi (Info Preview)' },
    city: { bn: 'আবুধাবি ও আল আইন', en: 'Abu Dhabi & Al Ain' },
    addressGuidance: {
      bn: 'অফিশিয়াল ঠিকানা ও অ্যাপয়েন্টমেন্টের জন্য অনুগ্রহ করে বাংলাদেশ পররাষ্ট্র মন্ত্রণালয় বা সংশ্লিষ্ট মিশনের অফিসিয়াল পোর্টাল যাচাই করুন।',
      en: 'Verify exact street address and booking slots directly through the Ministry of Foreign Affairs or official mission portal.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'নমুনা তথ্য এন্ট্রি · জরুরি প্রয়োজনে স্থানীয় ৯৯৯ এবং অফিসিয়াল মিশন হেল্পলাইন ব্যবহার করুন।', en: 'Sample informational entry · Use local 999 and verified official mission hotlines for emergencies.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট ও এমআরপি সেবা', en: 'e-Passport & MRP consular services' },
      { bn: 'নথি সত্যায়ন ও শ্রম কল্যাণ পরামর্শ', en: 'Document attestation & labor welfare support' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-uae-02',
    countryCode: 'uae',
    missionName: { bn: 'বাংলাদেশ কনস্যুলেট জেনারেল, দুবাই (তথ্য প্রিভিউ)', en: 'Consulate General of Bangladesh, Dubai (Info Preview)' },
    city: { bn: 'দুবাই ও উত্তর আমিরাত', en: 'Dubai & Northern Emirates' },
    addressGuidance: {
      bn: 'দুবাই, শারজাহ, আজমান ও উত্তর আমিরাতের প্রবাসীদের কনস্যুলার সেবার জন্য অফিসিয়াল কনস্যুলেট বিজ্ঞপ্তি অনুসরণ করুন।',
      en: 'Serves Dubai, Sharjah, Ajman, and Northern Emirates; verify consular counter timings on official mission notices.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'তথ্যমূলক নির্দেশিকা — কোনো সরকারি ওয়েবসাইটের বিকল্প নয়।', en: 'Informational guidance only — not affiliated with or replacing official government portals.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট নবায়ন ও জন্মনিবন্ধন', en: 'e-Passport renewal & birth registration' },
      { bn: 'পাওয়ার অব অ্যাটর্নি ও বাণিজ্যিক সত্যায়ন', en: 'Power of Attorney & commercial attestation' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-qa-01',
    countryCode: 'qa',
    missionName: { bn: 'বাংলাদেশ দূতাবাস, দোহা (তথ্য প্রিভিউ)', en: 'Embassy of Bangladesh, Doha (Info Preview)' },
    city: { bn: 'দোহা', en: 'Doha' },
    addressGuidance: {
      bn: 'দোহায় কনস্যুলার ও শ্রম কল্যাণ উইংয়ের সময়সূচি ও প্রয়োজনীয় নথি অফিসিয়াল বিজ্ঞপ্তি থেকে যাচাই করুন।',
      en: 'Verify Doha consular and labor welfare desk timings directly via official mission notices.',
    },
    serviceHours: { bn: 'রবিবার – বৃহস্পতিবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Sunday – Thursday (Verify official schedule)' },
    helplineNote: { bn: 'কাতার জরুরি নম্বর ৯৯৯; এটি একটি স্বাধীন তথ্যমূলক ডিরেক্টরি।', en: 'Qatar emergency line is 999; independent informational reference.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট ও কনস্যুলার সত্যায়ন', en: 'e-Passport & consular document attestation' },
      { bn: 'শ্রম কল্যাণ ও প্রবাসী সহায়তা উইং', en: 'Labor welfare & expatriate assistance wing' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-my-01',
    countryCode: 'my',
    missionName: { bn: 'বাংলাদেশ হাই কমিশন, কুয়ালালামপুর (তথ্য প্রিভিউ)', en: 'Bangladesh High Commission, Kuala Lumpur (Info Preview)' },
    city: { bn: 'কুয়ালালামপুর', en: 'Kuala Lumpur' },
    addressGuidance: {
      bn: 'কুয়ালালামপুরে পাসপোর্ট ও কনস্যুলার সেবার অনুমোদিত কেন্দ্র ও সময়সূচি অফিসিয়াল বিজ্ঞপ্তিতে যাচাই করুন।',
      en: 'Verify authorized passport drop-off points and consular timings through official High Commission announcements.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'মালয়েশিয়া জরুরি সেবা ৯৯৯; প্রতারক দালাল চক্র থেকে সাবধান থাকুন।', en: 'Malaysia emergency line is 999; avoid unauthorized middlemen.' },
    servicesList: [
      { bn: 'পাসপোর্ট নবায়ন ও অনুমোদিত ডেলিভারি কেন্দ্র', en: 'Passport renewal & authorized collection centers' },
      { bn: 'শ্রম কল্যাণ, ট্রাভেল পারমিট ও সত্যায়ন', en: 'Labor welfare, travel permits & attestation' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-sg-01',
    countryCode: 'sg',
    missionName: { bn: 'বাংলাদেশ হাই কমিশন, সিঙ্গাপুর (তথ্য প্রিভিউ)', en: 'Bangladesh High Commission, Singapore (Info Preview)' },
    city: { bn: 'সিঙ্গাপুর', en: 'Singapore' },
    addressGuidance: {
      bn: 'সিঙ্গাপুরে পাসপোর্ট, সত্যায়ন ও কল্যাণ সেবার অ্যাপয়েন্টমেন্ট পদ্ধতি অফিসিয়াল হাই কমিশন নির্দেশিকায় দেখুন।',
      en: 'Verify booking rules for passport, attestation, and welfare services via official High Commission guidance.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'সিঙ্গাপুর পুলিশ ৯৯৯, অ্যাম্বুলেন্স ৯৯৫।', en: 'Singapore Police 999, Ambulance/Fire 995.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট নবায়ন ও ডেলিভারি', en: 'e-Passport renewal & delivery' },
      { bn: 'শ্রম কল্যাণ ও নথি সত্যায়ন সেবা', en: 'Worker welfare & document attestation' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-uk-01',
    countryCode: 'uk',
    missionName: { bn: 'বাংলাদেশ হাই কমিশন, লন্ডন (তথ্য প্রিভিউ)', en: 'Bangladesh High Commission, London (Info Preview)' },
    city: { bn: 'লন্ডন', en: 'London' },
    addressGuidance: {
      bn: 'লন্ডন হাই কমিশনে কনস্যুলার অ্যাপয়েন্টমেন্ট ও ডাকযোগে সেবার নিয়মাবলি অফিসিয়াল নির্দেশিকায় যাচাই করুন।',
      en: 'Check official High Commission notices for London appointment slots and postal service eligibility.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'যুক্তরাজ্যের জরুরি সেবা ৯৯৯; এটি BANGLAVERSE-এর একটি স্বাধীন তথ্য নির্দেশিকা।', en: 'UK emergency number is 999; this listing is an independent informational reference.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট ও No Visa Required (NVR) সিল', en: 'e-Passport & No Visa Required (NVR) endorsement' },
      { bn: 'জন্মনিবন্ধন ও পাওয়ার অব অ্যাটর্নি সত্যায়ন', en: 'Birth registration & Power of Attorney attestation' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-uk-02',
    countryCode: 'uk',
    missionName: { bn: 'বাংলাদেশ সহকারী হাই কমিশন, বার্মিংহাম ও ম্যানচেস্টার (তথ্য প্রিভিউ)', en: 'Assistant High Commissions, Birmingham & Manchester (Info Preview)' },
    city: { bn: 'বার্মিংহাম / ম্যানচেস্টার', en: 'Birmingham / Manchester' },
    addressGuidance: {
      bn: 'মিডল্যান্ডস ও উত্তর ইংল্যান্ডের বাসিন্দারা আঞ্চলিক জুরিসডিকশন ও অ্যাপয়েন্টমেন্ট সূচি অফিসিয়াল পোর্টালে যাচাই করুন।',
      en: 'Serves Midlands and Northern England; verify regional jurisdiction and consular booking on official notices.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'স্বাধীন তথ্য প্রিভিউ — সরকারি ওয়েবসাইটের সাথে সরাসরি যুক্ত নয়।', en: 'Independent informational preview — not officially affiliated with government missions.' },
    servicesList: [
      { bn: 'আঞ্চলিক পাসপোর্ট ও NVR সেবা', en: 'Regional passport & NVR services' },
      { bn: 'কনস্যুলার সত্যায়ন ও নাগরিক সহায়তা', en: 'Consular attestations & citizen guidance' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-usa-01',
    countryCode: 'usa',
    missionName: { bn: 'বাংলাদেশ দূতাবাস, ওয়াশিংটন ডিসি (তথ্য প্রিভিউ)', en: 'Embassy of Bangladesh, Washington DC (Info Preview)' },
    city: { bn: 'ওয়াশিংটন ডিসি', en: 'Washington DC' },
    addressGuidance: {
      bn: 'আপনার স্টেট অনুযায়ী জুরিসডিকশন ও কনস্যুলার অ্যাপয়েন্টমেন্ট তালিকা অফিসিয়াল দূতাবাস পোর্টাল থেকে যাচাই করুন।',
      en: 'Confirm your state jurisdiction and appointment instructions directly via official Embassy resources.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'যুক্তরাষ্ট্রের জরুরি সেবা ৯১১; অফিসিয়াল ফর্ম ও ফি সর্বদা সরকারি সাইট থেকে যাচাই করুন।', en: 'US emergency number is 911; always verify consular fees and forms on official portals.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট, NVR ও দ্বৈত নাগরিকত্ব তথ্য', en: 'e-Passport, NVR & dual nationality services' },
      { bn: 'পাওয়ার অব অ্যাটর্নি ও নথি সত্যায়ন', en: 'Power of Attorney & document legalization' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-usa-02',
    countryCode: 'usa',
    missionName: { bn: 'বাংলাদেশ কনস্যুলেট জেনারেল, নিউ ইয়র্ক ও লস অ্যাঞ্জেলেস (তথ্য প্রিভিউ)', en: 'Consulates General of Bangladesh, New York & Los Angeles (Info Preview)' },
    city: { bn: 'নিউ ইয়র্ক / লস অ্যাঞ্জেলেস / মায়ামি', en: 'New York / Los Angeles / Miami' },
    addressGuidance: {
      bn: 'ইস্ট কোস্ট, ওয়েস্ট কোস্ট ও ফ্লোরিডা অঞ্চলের প্রবাসীদের জন্য নির্ধারিত কনস্যুলেট জুরিসডিকশন অফিসিয়াল বিজ্ঞপ্তিতে যাচাই করুন।',
      en: 'Verify East Coast, West Coast, and Southeast consular jurisdictions via official mission notices.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'স্বাধীন তথ্য প্রিভিউ — সরকারি সংস্থার সাথে যুক্ত নয়।', en: 'Independent informational preview — no official government affiliation.' },
    servicesList: [
      { bn: 'আঞ্চলিক ই-পাসপোর্ট ও NVR সেবা', en: 'Regional e-Passport & NVR counters' },
      { bn: 'মোবাইল কনস্যুলার ক্যাম্প বিজ্ঞপ্তি', en: 'Periodic mobile consular camp services' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-it-01',
    countryCode: 'it',
    missionName: { bn: 'বাংলাদেশ দূতাবাস, রোম (তথ্য প্রিভিউ)', en: 'Embassy of Bangladesh, Rome (Info Preview)' },
    city: { bn: 'রোম (মধ্য ও দক্ষিণ ইতালি)', en: 'Rome (Central & Southern Italy)' },
    addressGuidance: {
      bn: 'মধ্য ও দক্ষিণ ইতালির বাসিন্দাদের পাসপোর্ট ও কনস্যুলার অ্যাপয়েন্টমেন্টের জন্য অফিসিয়াল দূতাবাস বিজ্ঞপ্তি যাচাই করুন।',
      en: 'Verify appointment booking and consular rules for Central and Southern Italy on official Embassy notices.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'ইতালি/ইইউ একক জরুরি নম্বর ১১২।', en: 'Italy/EU unified emergency number is 112.' },
    servicesList: [
      { bn: 'ই-পাসপোর্ট নবায়ন ও জন্মনিবন্ধন', en: 'e-Passport renewal & birth registration' },
      { bn: 'বিবাহ ও নাগরিক নথি সত্যায়ন', en: 'Civil & family document attestation' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
  {
    id: 'emb-it-02',
    countryCode: 'it',
    missionName: { bn: 'বাংলাদেশ কনস্যুলেট জেনারেল, মিলান (তথ্য প্রিভিউ)', en: 'Consulate General of Bangladesh, Milan (Info Preview)' },
    city: { bn: 'মিলান (উত্তর ইতালি)', en: 'Milan (Northern Italy)' },
    addressGuidance: {
      bn: 'লোম্বার্দিয়া, ভেনেতো ও উত্তর ইতালির অঞ্চলগুলোর কনস্যুলার সেবার সূচি অফিসিয়াল কনস্যুলেট বিজ্ঞপ্তিতে যাচাই করুন।',
      en: 'Serves Lombardy, Veneto, and Northern Italy; confirm booking procedures on official Consulate notices.',
    },
    serviceHours: { bn: 'সোমবার – শুক্রবার (অফিশিয়াল সূচি যাচাই করুন)', en: 'Monday – Friday (Verify official schedule)' },
    helplineNote: { bn: 'স্বাধীন তথ্য নির্দেশিকা — সরকারি পোর্টালের বিকল্প নয়।', en: 'Independent informational reference — not an official government portal.' },
    servicesList: [
      { bn: 'উত্তর ইতালির পাসপোর্ট ও কনস্যুলার সেবা', en: 'Northern Italy passport & consular counter' },
      { bn: 'পাওয়ার অব অ্যাটর্নি ও প্রবাসী কল্যাণ', en: 'Power of Attorney & expatriate welfare' },
    ],
    isSample: true,
    moderationStatus: 'approved',
  },
];

/**
 * All 10 Core Probashi Connect Services
 */
export const PROBASHI_CORE_SERVICES: ProbashiServiceGuide[] = [
  {
    id: 'ps-01',
    index: '01',
    title: { bn: 'দেশভিত্তিক তথ্য ডিরেক্টরি', en: 'Country-Wise Information Directory' },
    summary: { bn: 'শীর্ষ ৮টি প্রবাসী গন্তব্যের জীবনযাত্রা, জরুরি নম্বর ও ব্যবহারিক চেকলিস্ট।', en: 'Living essentials, emergency lines, and arrival checklists across the top 8 diaspora hubs.' },
    details: { bn: 'প্রতিটি দেশের জন্য আলাদা পেজে স্থানীয় মুদ্রা, জরুরি যোগাযোগ, ভিসা ও রেমিট্যান্স সংক্রান্ত প্রাথমিক ধারণা একত্রে সাজানো রয়েছে।', en: 'Each destination country page consolidates emergency numbers, document reminders, and everyday orientation tips.' },
    disclaimer: { bn: 'সাধারণ তথ্য নির্দেশিকা — চূড়ান্ত আইনি ও ভ্রমণ তথ্যের জন্য সংশ্লিষ্ট দেশের অফিসিয়াল কর্তৃপক্ষ যাচাই করুন।', en: 'General informational guide — verify binding rules with official destination authorities.' },
    checklist: [
      { bn: 'গন্তব্য দেশের জরুরি নম্বর ফোনে সংরক্ষণ করুন', en: 'Save host-country emergency numbers on your phone' },
      { bn: 'পাসপোর্ট ও রেসিডেন্সি কার্ডের নিরাপদ ডিজিটাল কপি রাখুন', en: 'Keep encrypted backups of passport and residence permit copies' },
    ],
    relatedRoute: '/modules/probashi-connect/countries',
  },
  {
    id: 'ps-02',
    index: '02',
    title: { bn: 'দূতাবাস ও কনস্যুলেট ডিরেক্টরি', en: 'Embassy & Consulate Directory' },
    summary: { bn: 'বিদেশে বাংলাদেশ মিশনগুলোর শহরভিত্তিক তথ্য ও কনস্যুলার প্রস্তুতি গাইড।', en: 'City-level overview of Bangladesh missions abroad and consular appointment checklists.' },
    details: { bn: 'পাসপোর্ট, সত্যায়ন বা কল্যাণ সেবার আগে কোন কোন কাগজপত্র সঙ্গে নিতে হয় তার সহজ তালিকা।', en: 'Structured pre-visit preparation notes for passport, attestation, and welfare desks.' },
    disclaimer: { bn: 'BANGLAVERSE কোনো সরকারি সংস্থা বা দূতাবাসের সাথে যুক্ত নয়। অফিসিয়াল ঠিকানা ও ফি সর্বদা সরকারি সূত্রে যাচাই করুন।', en: 'BANGLAVERSE is not affiliated with any government ministry or embassy. Always verify official addresses and fees directly.' },
    checklist: [
      { bn: 'অফিশিয়াল অ্যাপয়েন্টমেন্ট নিশ্চিত না করে ভ্রমণ করবেন না', en: 'Confirm official booking rules before visiting a mission' },
      { bn: 'মূল পাসপোর্ট ও রেসিডেন্সি কার্ড সাথে রাখুন', en: 'Carry original passport and host residency ID' },
    ],
    relatedRoute: '/modules/probashi-connect/countries',
  },
  {
    id: 'ps-03',
    index: '03',
    title: { bn: 'পাসপোর্ট ও নথিপত্র নির্দেশিকা', en: 'Passport & Document Guidance' },
    summary: { bn: 'ই-পাসপোর্ট নবায়ন, NVR, জন্মনিবন্ধন ও সত্যায়নের সাধারণ ধাপ।', en: 'Step-by-step preparation notes for e-Passport renewal, NVR, and attestations.' },
    details: { bn: 'পাসপোর্টের মেয়াদ কমপক্ষে ৬ মাস থাকতেই নবায়ন শুরু করা এবং নামের বানান এনআইডি/জন্মনিবন্ধনের সাথে মিলিয়ে নেওয়ার পরামর্শ।', en: 'Start renewals at least 6 months before expiry and verify spelling consistency across NID and birth records.' },
    disclaimer: { bn: 'এটি প্রস্তুতিমূলক তথ্য গাইড; আবেদন কেবল অনুমোদিত সরকারি পোর্টালে জমা দিন।', en: 'Preparation guide only; submit official applications exclusively through authorized government portals.' },
    checklist: [
      { bn: 'পাসপোর্ট, এনআইডি ও জন্মনিবন্ধনের নামের বানান মিলিয়ে নিন', en: 'Cross-check spelling across passport, NID, and birth certificate' },
      { bn: 'আবেদনের ডেলিভারি স্লিপ নিরাপদে সংরক্ষণ করুন', en: 'Keep official delivery slips and payment receipts' },
    ],
  },
  {
    id: 'ps-04',
    index: '04',
    title: { bn: 'ভিসা ও ইমিগ্রেশন তথ্য', en: 'Visa & Immigration Information' },
    summary: { bn: 'কাজের ভিসা, স্টুডেন্ট ভিসা ও ফ্যামিলি স্পনসরশিপ সম্পর্কে সচেতনতা।', en: 'Awareness guides on work permits, student visas, and family sponsorship.' },
    details: { bn: 'ভিসা প্রতারণা এড়াতে অনুমোদিত এজেন্সি যাচাই, লিখিত অফার লেটার পরীক্ষা এবং মেয়াদোত্তীর্ণ হওয়ার আগেই নবায়নের দিকনির্দেশনা।', en: 'How to avoid visa fraud, verify written contracts, and track permit renewal windows responsibly.' },
    disclaimer: { bn: 'এটি কোনো আইনি পরামর্শ নয়; ইমিগ্রেশন বিষয়ে সংশ্লিষ্ট দেশের অফিসিয়াল কর্তৃপক্ষ বা নিবন্ধিত আইনজীবীর পরামর্শ নিন।', en: 'Not legal advice; consult official immigration authorities or licensed counsel for legal decisions.' },
    checklist: [
      { bn: 'অনানুষ্ঠানিক বা যাচাইহীন ভিসা অফারে অগ্রিম অর্থ দেবেন না', en: 'Never pay advance fees on unverified informal visa offers' },
      { bn: 'ভিসার মেয়াদ শেষ হওয়ার ৬০ দিন আগে নবায়ন পরিকল্পনা করুন', en: 'Plan permit renewals at least 60 days ahead of expiry' },
    ],
  },
  {
    id: 'ps-05',
    index: '05',
    title: { bn: 'রেমিট্যান্স তথ্য ও নিরাপত্তা', en: 'Remittance Information' },
    summary: { bn: 'বৈধ ব্যাংকিং চ্যানেলে অর্থ পাঠানো, বিনিময় হার তুলনা ও প্রতারণা প্রতিরোধ।', en: 'Using licensed banking channels, comparing exchange rates, and preventing transfer scams.' },
    details: { bn: 'লাইসেন্সপ্রাপ্ত ব্যাংক ও মানি ট্রান্সফার অপারেটর ব্যবহারের সুবিধা, লেনদেন রসিদ সংরক্ষণ এবং দেশে পরিবারের অ্যাকাউন্ট নিরাপত্তার নির্দেশিকা।', en: 'Benefits of regulated transfer channels, keeping transaction receipts, and safeguarding beneficiary bank details in Bangladesh.' },
    disclaimer: { bn: 'আর্থিক বা বিনিময় হার সংক্রান্ত তথ্য সময়ের সাথে পরিবর্তিত হয়; সর্বদা সংশ্লিষ্ট ব্যাংক বা বাংলাদেশ ব্যাংকের হালনাগাদ নিয়ম দেখুন।', en: 'Rates and incentives change over time; verify current rules with your bank and Bangladesh Bank.' },
    checklist: [
      { bn: 'কেবল অনুমোদিত ব্যাংক বা লাইসেন্সপ্রাপ্ত এক্সচেঞ্জ ব্যবহার করুন', en: 'Use only licensed banks or regulated remittance providers' },
      { bn: 'কোনো অজানা ব্যক্তির সাথে OTP বা ব্যাংক পিন শেয়ার করবেন না', en: 'Never share OTPs or banking PINs with anyone' },
    ],
  },
  {
    id: 'ps-06',
    index: '06',
    title: { bn: 'চাকরি ও দক্ষতা উন্নয়ন রিসোর্স', en: 'Job & Skill Development Resources' },
    summary: { bn: 'আন্তর্জাতিক সিভি, ভাষা দক্ষতা, কারিগরি সনদ ও প্রবাসী ক্যারিয়ার প্রস্তুতি।', en: 'International CV templates, language upskilling, trade certifications, and career readiness.' },
    details: { bn: 'বিদেশে কর্মক্ষেত্রের মানদণ্ড অনুযায়ী পেশাগত দক্ষতা বৃদ্ধি এবং Porashona 360-এর দক্ষতা রিসোর্সের সাথে সংযোগ।', en: 'Preparing for global workplace standards with language, safety, and technical skill tracks connecting to Porashona 360.' },
    disclaimer: { bn: 'BANGLAVERSE সরাসরি ভিসা বা চাকরির নিশ্চয়তা দেয় না; এটি শিক্ষামূলক প্রস্তুতি রিসোর্স।', en: 'BANGLAVERSE does not guarantee employment or visas; this is an educational preparation resource.' },
    checklist: [
      { bn: 'কারিগরি ও শিক্ষাগত সনদের সত্যায়িত কপি রাখুন', en: 'Maintain attested copies of academic and trade certificates' },
      { bn: 'গন্তব্য দেশের কাজের ভাষা ও নিরাপত্তা বিধি শিখুন', en: 'Build host-country language and workplace safety proficiency' },
    ],
    relatedRoute: '/modules/porashona-360',
  },
  {
    id: 'ps-07',
    index: '07',
    title: { bn: 'ভ্রমণ ও বিমানবন্দর নির্দেশিকা', en: 'Travel Guidance' },
    summary: { bn: 'ব্যাগেজ নিয়ম, ট্রানজিট প্রস্তুতি, কাস্টমস সচেতনতা ও স্বাস্থ্য চেকলিস্ট।', en: 'Baggage limits, transit tips, customs awareness, and pre-flight checklists.' },
    details: { bn: 'আন্তর্জাতিক ফ্লাইটের আগে প্রয়োজনীয় নথি, প্রেসক্রিপশন ওষুধ বহনের নিয়ম এবং জরুরি যোগাযোগ কার্ড সঙ্গে রাখার সহজ গাইড।', en: 'Essential pre-flight checks covering prescription medicines, transit documents, and emergency contact cards.' },
    disclaimer: { bn: 'সর্বশেষ ব্যাগেজ ও কাস্টমস বিধিমালা আপনার এয়ারলাইন এবং বিমানবন্দর কর্তৃপক্ষের মাধ্যমে নিশ্চিত করুন।', en: 'Always verify current baggage and customs regulations with your airline and airport authorities.' },
    checklist: [
      { bn: 'নিয়মিত ওষুধের সাথে চিকিৎসকের প্রেসক্রিপশন রাখুন', en: 'Carry doctor prescriptions alongside regular medications' },
      { bn: 'অন্যের অজানা পার্সেল বা লাগেজ কখনো বহন করবেন না', en: 'Never carry uninspected packages on behalf of strangers' },
    ],
  },
  {
    id: 'ps-08',
    index: '08',
    title: { bn: 'প্রবাসী কমিউনিটি নেটওয়ার্ক', en: 'Expatriate Community' },
    summary: { bn: 'শহরভিত্তিক প্রবাসী অভিজ্ঞতা, আবাসন পরামর্শ ও কমিউনিটি পোস্ট।', en: 'City-based diaspora experiences, newcomer housing advice, and moderated community discussions.' },
    details: { bn: 'বিভিন্ন দেশে থাকা প্রবাসীদের মধ্যে ইতিবাচক অভিজ্ঞতা বিনিময় এবং মডারেটেড কমিউনিটি পোস্ট বোর্ড।', en: 'Moderated space for expatriates to share constructive relocation tips and community updates.' },
    disclaimer: { bn: 'কমিউনিটি পোস্টগুলো সদস্যদের নিজস্ব অভিজ্ঞতা; ব্যক্তিগত নথি বা আর্থিক তথ্য কখনো প্রকাশ্যে শেয়ার করবেন না।', en: 'Community posts reflect member experiences; never post sensitive personal documents or financial info publicly.' },
    checklist: [
      { bn: 'প্রকাশ্য পোস্টে পাসপোর্ট নম্বর বা ফোন নম্বর দেওয়া থেকে বিরত থাকুন', en: 'Avoid posting passport numbers or private phone numbers publicly' },
      { bn: 'সন্দেহজনক পোস্ট দেখলে রিপোর্ট বাটন ব্যবহার করুন', en: 'Use the Report action on suspicious or misleading posts' },
    ],
  },
  {
    id: 'ps-09',
    index: '09',
    title: { bn: 'পরিবার সহায়তা সেবা', en: 'Family Support Services' },
    summary: { bn: 'দেশে থাকা পরিবারের জন্য স্থানীয় সেবা, শিক্ষা, স্বাস্থ্য ও গোপনীয় সহায়তা অনুরোধ।', en: 'Private assistance requests plus local services, education, and healthcare discovery for families in Bangladesh.' },
    details: { bn: 'প্রবাস থেকে বাংলাদেশে থাকা বাবা-মা ও পরিবারের জন্য GRAMVERSE-এর স্থানীয় সেবা ও Digital Doctor Khana-এর সাথে সমন্বিত সংযোগ।', en: 'Bridges expatriates directly to GRAMVERSE local directories, Porashona 360 education, and Digital Doctor Khana healthcare.' },
    disclaimer: { bn: 'পরিবার সহায়তা অনুরোধগুলো সম্পূর্ণ ব্যক্তিগত ও RLS সুরক্ষিত—কখনো প্রকাশ্যে দেখানো হয় না।', en: 'Family assistance requests are strictly private and RLS-protected—never displayed publicly.' },
    checklist: [
      { bn: 'ড্যাশবোর্ডে আপনার প্রবাসী প্রোফাইল ও জরুরি যোগাযোগ হালনাগাদ করুন', en: 'Keep your private Expatriate Profile emergency contact up to date' },
      { bn: 'জেলার স্থানীয় সেবা খুঁজতে GRAMVERSE ডিরেক্টরি ব্যবহার করুন', en: 'Use GRAMVERSE to discover vetted local services in your home district' },
    ],
    relatedRoute: '/modules/probashi-connect/family-support',
  },
  {
    id: 'ps-10',
    index: '10',
    title: { bn: 'হেল্প ও কন্টাক্ট সেন্টার', en: 'Help & Contact Center' },
    summary: { bn: 'তথ্যগত জিজ্ঞাসা, ভুল তথ্য সংশোধন অনুরোধ এবং ব্যক্তিগত সাপোর্ট টিকেট।', en: 'Informational inquiries, directory correction requests, and private support forms.' },
    details: { bn: 'প্ল্যাটফর্ম ব্যবহারে যেকোনো সমস্যা বা প্রবাসী ডিরেক্টরি হালনাগাদের জন্য সরাসরি যোগাযোগের নিরাপদ ফর্ম।', en: 'Dedicated form for platform help, directory accuracy feedback, and private assistance follow-ups.' },
    disclaimer: { bn: 'জীবনহানিকর জরুরি অবস্থায় ফর্মের অপেক্ষা না করে সরাসরি আপনার অবস্থানরত দেশের জরুরি নম্বরে কল করুন।', en: 'In life-threatening emergencies, call local emergency services immediately instead of submitting a web form.' },
    checklist: [
      { bn: 'জরুরি পরিস্থিতিতে সরাসরি ৯৯৯/৯১১/১১২ কল করুন', en: 'Dial local emergency numbers (999/911/112) first in urgent crises' },
      { bn: 'সাধারণ সহায়তার জন্য পরিষ্কারভাবে দেশ ও জেলা উল্লেখ করুন', en: 'Include your host country and home district for faster routing' },
    ],
    relatedRoute: '/modules/probashi-connect/help',
  },
];

export const SAMPLE_PROBASHI_COMMUNITY: CommunityPostItem[] = [
  {
    id: 'ppost-01',
    moduleKey: 'probashi-connect',
    postType: 'post',
    countryCode: 'uk',
    locationLabel: { bn: 'লন্ডন, যুক্তরাজ্য', en: 'London, United Kingdom' },
    title: {
      bn: 'নতুন আন্তর্জাতিক শিক্ষার্থীদের জন্য জিপি (GP) ও ব্যাংক অ্যাকাউন্ট খোলার অভিজ্ঞতা',
      en: 'First-week checklist for new Bangladeshi students registering with a UK GP and bank',
    },
    body: {
      bn: 'যুক্তরাজ্যে আসার প্রথম সপ্তাহেই বিশ্ববিদ্যালয়ের কনফার্মেশন লেটার নিয়ে স্থানীয় জিপি সার্জারিতে নিবন্ধন করলে পরবর্তী চিকিৎসা সহজ হয়।',
      en: 'Registering with your neighborhood GP surgery during orientation week using your university letter saves time later in the term.',
    },
    authorLabel: 'Tanvir Rahman, Student Circle (Sample)',
    isSample: true,
    moderationStatus: 'approved',
    createdAt: '2026-11-25T14:00:00Z',
  },
  {
    id: 'ppost-02',
    moduleKey: 'probashi-connect',
    postType: 'announcement',
    countryCode: 'uae',
    locationLabel: { bn: 'দুবাই, সংযুক্ত আরব আমিরাত', en: 'Dubai, UAE' },
    title: {
      bn: 'প্রবাসী কর্মীদের জন্য সাপ্তাহিক আর্থিক সচেতনতা ও বৈধ রেমিট্যান্স কর্মশালা (নমুনা)',
      en: 'Weekend financial literacy & safe remittance awareness session (Sample)',
    },
    body: {
      bn: 'ব্যাংকিং চ্যানেল, ডিজিটাল প্রতারণা থেকে সুরক্ষা এবং বাংলাদেশে পরিবারের সঞ্চয় পরিকল্পনা নিয়ে উন্মুক্ত আলোচনা।',
      en: 'Community discussion covering formal remittance channels, scam prevention, and family savings planning back in Bangladesh.',
    },
    authorLabel: 'Dubai Bangla Professionals (Sample)',
    isSample: true,
    moderationStatus: 'approved',
    createdAt: '2026-11-23T11:30:00Z',
  },
  {
    id: 'ppost-03',
    moduleKey: 'probashi-connect',
    postType: 'help_request',
    countryCode: 'ksa',
    locationLabel: { bn: 'রিয়াদ, সৌদি আরব', en: 'Riyadh, Saudi Arabia' },
    title: {
      bn: 'কুমিল্লায় থাকা বাবা-মায়ের জন্য নির্ভরযোগ্য ইলেকট্রিশিয়ান ও স্বাস্থ্য পরীক্ষার পরামর্শ',
      en: 'Recommendations for trusted home maintenance and health checkup support in Cumilla',
    },
    body: {
      bn: 'আমি রিয়াদে থাকি। কুমিল্লার দাউদকান্দিতে থাকা পরিবারের জন্য বিশ্বস্ত স্থানীয় সেবা খুঁজতে GRAMVERSE ডিরেক্টরি ব্যবহার করছি—আরও কোনো পরামর্শ থাকলে জানান।',
      en: 'Based in Riyadh and using GRAMVERSE to locate dependable local services for my parents in Daudkandi, Cumilla.',
    },
    authorLabel: 'Expatriate Member (Sample)',
    isSample: true,
    moderationStatus: 'approved',
    createdAt: '2026-11-21T16:15:00Z',
  },
  {
    id: 'ppost-04',
    moduleKey: 'probashi-connect',
    postType: 'post',
    countryCode: 'sg',
    locationLabel: { bn: 'সিঙ্গাপুর', en: 'Singapore' },
    title: {
      bn: 'BCA CoreTrade আপগ্রেডেশন কোর্স কীভাবে আমার বেতন ও চাকরির স্থায়িত্ব বাড়াল',
      en: 'How completing BCA CoreTrade certification improved my job security in Singapore',
    },
    body: {
      bn: 'সাপ্তাহিক ছুটির দিনে প্রশিক্ষণ নিয়ে R1 হায়ার-স্কিলড স্ট্যাটাস অর্জনের পর আমার কর্মক্ষেত্রে দায়িত্ব ও সুযোগ-সুবিধা উভয়ই বেড়েছে।',
      en: 'Attending weekend classes to earn higher-skilled R1 status opened up better technical roles and longer contract stability.',
    },
    authorLabel: 'Mahfuzur Rahman (Sample)',
    isSample: true,
    moderationStatus: 'approved',
    createdAt: '2026-11-20T09:00:00Z',
  },
  {
    id: 'ppost-05',
    moduleKey: 'probashi-connect',
    postType: 'post',
    countryCode: 'it',
    locationLabel: { bn: 'মিলান, ইতালি', en: 'Milan, Italy' },
    title: {
      bn: 'নতুন প্রবাসীদের জন্য CPIA-তে ইতালীয় ভাষা A2 কোর্স ও Codice Fiscale টিপস',
      en: 'Beginner guide to public CPIA Italian A2 classes and getting your Codice Fiscale',
    },
    body: {
      bn: 'ইতালিতে এসে প্রথম কয়েক মাসের মধ্যেই স্থানীয় CPIA কেন্দ্রে নাম নিবন্ধন করলে খুব কম খরচে ইতালীয় ভাষা শেখা যায়, যা পারমিট নবায়ন ও চাকরিতে জরুরি।',
      en: 'Enrolling early at your neighborhood public CPIA center gives affordable A2/B1 Italian certification essential for long-term permits and work.',
    },
    authorLabel: 'Nusrat Jahan, Milan Forum (Sample)',
    isSample: true,
    moderationStatus: 'approved',
    createdAt: '2026-11-19T12:30:00Z',
  },
];

export function getCountryByCode(code: string | undefined): CountryInfo | undefined {
  return TOP_8_COUNTRIES.find((c) => c.code === (code?.toLowerCase() as CountryCode));
}
