import type { FaqItem, ModuleDefinition, StatItem, UpdateItem } from '../types/database';

export const BANGLAVERSE_LOGO_PATH =
  '/assets/aistudio/file_00000000d3688211873c9e6c686bd208_61ebae9a.png';

export const MODULES: ModuleDefinition[] = [
  {
    slug: 'gramverse',
    index: '01',
    name: {
      bn: 'GRAMVERSE',
      en: 'GRAMVERSE',
    },
    subtitle: {
      bn: 'গ্রামীণ বাণিজ্য, কৃষি ও স্মার্ট গ্রাম নেটওয়ার্ক',
      en: 'Rural commerce, smart agriculture & village digital hub',
    },
    shortDescription: {
      bn: 'কৃষক, গ্রামীণ উদ্যোক্তা ও স্থানীয় কারিগরদের সরাসরি বাজারদর, ডিজিটাল হাট ও কৃষি পরামর্শের সাথে যুক্ত করার প্ল্যাটফর্ম।',
      en: 'Connecting farmers, rural entrepreneurs, and artisans directly with transparent market prices, digital village hubs, and agritech guidance.',
    },
    longDescription: {
      bn: 'GRAMVERSE বাংলাদেশের ৬৪ জেলার গ্রামীণ অর্থনীতিকে ডিজিটাল রূপান্তরের মূলধারায় নিয়ে আসার জন্য পরিকল্পিত। মধ্যস্বত্বভোগী কমিয়ে ন্যায্যমূল্য নিশ্চিত করা, স্থানীয় পণ্যের জাতীয় ও বৈশ্বিক ব্র্যান্ডিং এবং আবহাওয়া-ভিত্তিক কৃষি তথ্য সরবরাহই এর প্রধান লক্ষ্য।',
      en: 'GRAMVERSE is engineered to bring rural economies across all 64 districts into the digital mainstream—reducing supply-chain friction, verifying fair farmgate prices, and opening national markets to village producers.',
    },
    targetAudience: {
      bn: 'কৃষক, গ্রামীণ ক্ষুদ্র উদ্যোক্তা, হস্তশিল্পী ও ইউনিয়ন পর্যায়ের সমবায় সদস্য',
      en: 'Farmers, rural micro-entrepreneurs, artisans, and local agricultural cooperatives',
    },
    accentHex: '#006A4E',
    imagePath: '/src/assets/images/module_gramverse_1795992197973.jpg',
    imageAlt: {
      bn: 'সবুজ ধানক্ষেতের পাশে ডিজিটাল ট্যাবলেটে বাজার তথ্য দেখছেন একজন গ্রামীণ উদ্যোক্তা',
      en: 'Rural Bangladeshi entrepreneur reviewing digital village logistics on a tablet overlooking emerald rice fields',
    },
    capabilities: [
      {
        title: { bn: 'দৈনিক কৃষি ও হাট বাজারদর', en: 'Daily Farmgate & Haat Prices' },
        description: {
          bn: 'জেলা ও উপজেলা ভিত্তিক স্বচ্ছ বাজারদর এবং চাহিদা বিশ্লেষণ।',
          en: 'District-level produce pricing benchmarks and regional demand snapshots.',
        },
      },
      {
        title: { bn: 'গ্রামীণ ডিজিটাল মার্কেটপ্লেস', en: 'Direct Village Marketplace' },
        description: {
          bn: 'স্থানীয় উৎপাদক ও হস্তশিল্পীদের সরাসরি ক্রেতার সাথে সংযোগ।',
          en: 'Direct storefront listings for regional harvests, handicrafts, and cottage industries.',
        },
      },
      {
        title: { bn: 'আবহাওয়া ও ফসল পরামর্শ', en: 'Seasonal Crop & Weather Alerts' },
        description: {
          bn: 'মৌসুমভিত্তিক চাষাবাদ গাইড ও বাংলায় সহজ সতর্কবার্তা।',
          en: 'Localized Bengali seasonal advisories and pest-management checklists.',
        },
      },
    ],
    roadmap: [
      {
        phase: { bn: 'ধাপ ১ (চলমান)', en: 'Phase 1 (Current)' },
        title: { bn: 'ফাউন্ডেশন ও প্রোফাইল সংযোগ', en: 'Foundation & Unified Identity' },
        summary: {
          bn: 'BANGLAVERSE একক অ্যাকাউন্ট ও জেলা-ভিত্তিক প্রোফাইল কাঠামো সম্পন্ন।',
          en: 'Shared BANGLAVERSE authentication and district-aware profile schema ready.',
        },
      },
      {
        phase: { bn: 'ধাপ ২ (আসন্ন)', en: 'Phase 2 (Next)' },
        title: { bn: 'ডিজিটাল হাট ও বাজারদর ডিরেক্টরি', en: 'Digital Haat & Price Directory' },
        summary: {
          bn: 'কৃষিপণ্য তালিকাভুক্তি, ক্রেতা-বিক্রেতা যোগাযোগ ও অর্ডার ট্র্যাকিং।',
          en: 'Verified producer listings, buyer inquiries, and regional price boards.',
        },
      },
      {
        phase: { bn: 'ধাপ ৩ (পরিকল্পিত)', en: 'Phase 3 (Planned)' },
        title: { bn: 'লজিস্টিকস ও সমবায় ড্যাশবোর্ড', en: 'Logistics & Cooperative Suite' },
        summary: {
          bn: 'পণ্য পরিবহন সমন্বয় এবং গ্রামীণ উদ্যোক্তা বিশ্লেষণ টুল।',
          en: 'Shared collection-point dispatch and cooperative inventory analytics.',
        },
      },
    ],
    previewHighlights: [
      { bn: '৬৪ জেলার গ্রামীণ পণ্য শ্রেণিবিন্যাস কাঠামো', en: 'Structured taxonomy across all 64 districts' },
      { bn: 'কম ডেটা খরচে মোবাইল-বান্ধব বাংলা ইন্টারফেস', en: 'Low-bandwidth mobile-first Bengali workflows' },
      { bn: 'সমন্বিত BANGLAVERSE প্রোফাইলের সাথে সরাসরি সংযুক্ত', en: 'Directly wired to unified BANGLAVERSE profiles' },
    ],
  },
  {
    slug: 'probashi-connect',
    index: '02',
    name: {
      bn: 'Probashi Connect',
      en: 'Probashi Connect',
    },
    subtitle: {
      bn: 'বিশ্বজুড়ে বাংলাদেশি প্রবাসীদের সমন্বিত সেবা ও কমিউনিটি',
      en: 'Global Bangladeshi diaspora network, guidance & family support',
    },
    shortDescription: {
      bn: 'বিদেশে অবস্থানরত বাংলাদেশিদের জন্য বৈধ রেমিট্যান্স গাইড, দূতাবাস তথ্য, জরুরি সহায়তা এবং দেশের পরিবারের সাথে নিরাপদ সংযোগ।',
      en: 'Verified remittance guides, embassy directories, emergency support resources, and trusted community links for Bangladeshis living worldwide.',
    },
    longDescription: {
      bn: 'Probashi Connect মধ্যপ্রাচ্য, ইউরোপ, উত্তর আমেরিকা ও এশিয়ার বিভিন্ন দেশে বসবাসরত লক্ষ লক্ষ প্রবাসী বাংলাদেশির নির্ভরযোগ্য ডিজিটাল সঙ্গী হিসেবে নকশা করা হচ্ছে—যাতে জরুরি তথ্য, কাগজপত্র নির্দেশিকা এবং কমিউনিটি সহায়তা হাতের মুঠোয় থাকে।',
      en: 'Probashi Connect is being built as a dependable digital companion for the global Bangladeshi diaspora across the Middle East, Europe, North America, and Asia—centralizing official guidance, community circles, and family support.',
    },
    targetAudience: {
      bn: 'প্রবাসী কর্মী, আন্তর্জাতিক শিক্ষার্থী, পেশাজীবী ও দেশে অবস্থানরত তাঁদের পরিবার',
      en: 'Expatriate workers, international students, global professionals, and their families in Bangladesh',
    },
    accentHex: '#0284C7',
    imagePath: '/src/assets/images/module_probashi_connect_1795992198440.jpg',
    imageAlt: {
      bn: 'আন্তর্জাতিক বিমানবন্দর টার্মিনালে ভিডিও কলে পরিবারের সাথে কথা বলছেন একজন প্রবাসী বাংলাদেশি পেশাজীবী',
      en: 'Bangladeshi global professional connecting via video call with family at an international transit hub',
    },
    capabilities: [
      {
        title: { bn: 'দূতাবাস ও কনস্যুলার ডিরেক্টরি', en: 'Embassy & Consular Directory' },
        description: {
          bn: 'দেশভিত্তিক বাংলাদেশ মিশনের ঠিকানা, হেল্পলাইন ও পাসপোর্ট সেবার ধাপসমূহ।',
          en: 'Country-by-country Bangladesh mission contacts, helplines, and document checklists.',
        },
      },
      {
        title: { bn: 'বৈধ রেমিট্যান্স ও আর্থিক সচেতনতা', en: 'Verified Remittance Guidance' },
        description: {
          bn: 'নিরাপদ ব্যাংকিং চ্যানেল, প্রণোদনা তথ্য এবং প্রতারণা প্রতিরোধ নির্দেশিকা।',
          en: 'Transparent guides to formal remittance channels, incentives, and fraud prevention.',
        },
      },
      {
        title: { bn: 'প্রবাসী কমিউনিটি ও দক্ষতা নেটওয়ার্ক', en: 'Diaspora Community & Mentorship' },
        description: {
          bn: 'শহরভিত্তিক প্রবাসী কমিউনিটি, আবাসন পরামর্শ ও ক্যারিয়ার মেন্টরশিপ।',
          en: 'City-based community chapters, relocation checklists, and career mentorship.',
        },
      },
    ],
    roadmap: [
      {
        phase: { bn: 'ধাপ ১ (চলমান)', en: 'Phase 1 (Current)' },
        title: { bn: 'দ্বিভাষিক কোর ও প্রোফাইল ভিত্তি', en: 'Bilingual Core & Account Base' },
        summary: {
          bn: 'বাংলা ও ইংরেজি উভয় ভাষায় বিশ্বজুড়ে দ্রুত অ্যাক্সেসের ভিত্তি তৈরি।',
          en: 'Global bilingual access foundation and account authentication ready.',
        },
      },
      {
        phase: { bn: 'ধাপ ২ (আসন্ন)', en: 'Phase 2 (Next)' },
        title: { bn: 'দেশভিত্তিক হাব ও কনস্যুলার গাইড', en: 'Country Hubs & Consular Guides' },
        summary: {
          bn: 'প্রধান প্রবাসী গন্তব্য দেশগুলোর জন্য যাচাইকৃত সেবা ডিরেক্টরি।',
          en: 'Searchable country directories with verified emergency and consular workflows.',
        },
      },
      {
        phase: { bn: 'ধাপ ৩ (পরিকল্পিত)', en: 'Phase 3 (Planned)' },
        title: { bn: 'প্রবাসী ফোরাম ও ফ্যামিলি কেয়ার লিংক', en: 'Community Forums & Family Care' },
        summary: {
          bn: 'দেশে থাকা পরিবারের জন্য Digital Doctor Khana ও শিক্ষাসেবার সাথে সংযোগ।',
          en: 'Cross-module support connecting diaspora members to healthcare and education for family back home.',
        },
      },
    ],
    previewHighlights: [
      { bn: 'বিশ্বের প্রধান প্রবাসী গন্তব্যগুলোর জন্য সমন্বিত তথ্য কাঠামো', en: 'Structured directories for major diaspora corridors' },
      { bn: 'একক অ্যাকাউন্ট থেকে দেশের পরিবারের সেবা ব্যবস্থাপনা', en: 'Unified account bridging abroad and family services in Bangladesh' },
      { bn: 'দ্বিভাষিক জরুরি সহায়তা ও ডকুমেন্ট চেকলিস্ট', en: 'Bilingual emergency contacts and document checklists' },
    ],
  },
  {
    slug: 'porashona-360',
    index: '03',
    name: {
      bn: 'Porashona 360',
      en: 'Porashona 360',
    },
    subtitle: {
      bn: 'দ্বিভাষিক স্মার্ট শিক্ষা, পরীক্ষা প্রস্তুতি ও দক্ষতা উন্নয়ন',
      en: 'Bilingual smart education, exam readiness & career skills',
    },
    shortDescription: {
      bn: 'স্কুল-কলেজের পাঠ্যক্রম, বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি, ফ্রিল্যান্সিং ও আধুনিক প্রযুক্তি শিক্ষার জন্য সমন্বিত ডিজিটাল একাডেমি।',
      en: 'Structured digital learning spanning national curricula, university admissions, practical technology tracks, and bilingual study tools.',
    },
    longDescription: {
      bn: 'Porashona 360 বাংলাদেশের শিক্ষার্থীদের জন্য মানসম্মত শিক্ষা সবার দোরগোড়ায় পৌঁছে দিতে তৈরি হচ্ছে—যেখানে একাডেমিক পাঠ্যবইয়ের পাশাপাশি আধুনিক কর্মমুখী দক্ষতা, মক টেস্ট এবং ব্যক্তিগত অগ্রগতি ট্র্যাকিং থাকবে।',
      en: 'Porashona 360 brings structured, equitable learning to students across Bangladesh—combining academic coursework, exam preparation, practical digital skills, and measurable progress tracking.',
    },
    targetAudience: {
      bn: 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষার্থী, ভর্তিচ্ছু, বিশ্ববিদ্যালয় শিক্ষার্থী ও চাকরিপ্রার্থী',
      en: 'Secondary and higher-secondary students, university applicants, and upskilling professionals',
    },
    accentHex: '#0F766E',
    imagePath: '/src/assets/images/module_porashona_360_1795992199780.jpg',
    imageAlt: {
      bn: 'আধুনিক ডিজিটাল লাইব্রেরিতে ল্যাপটপ ও পাঠ্যবই নিয়ে দলগতভাবে পড়াশোনা করছেন শিক্ষার্থীরা',
      en: 'Bangladeshi university students collaborating with laptops and study notebooks in a bright modern learning studio',
    },
    capabilities: [
      {
        title: { bn: 'জাতীয় পাঠ্যক্রম ও অধ্যায়ভিত্তিক নোট', en: 'Structured Curriculum Library' },
        description: {
          bn: 'বাংলা ও ইংরেজি ভার্সনের জন্য সুবিন্যস্ত অধ্যায়ভিত্তিক পাঠ ও সংক্ষিপ্ত নোট।',
          en: 'Organized chapter guides and concise bilingual notes for core academic tracks.',
        },
      },
      {
        title: { bn: 'অনলাইন মডেল টেস্ট ও মূল্যায়ন', en: 'Timed Model Tests & Analytics' },
        description: {
          bn: 'ভর্তি ও চাকরির পরীক্ষার অনুশীলন এবং বিষয়ভিত্তিক দুর্বলতা নির্ণয়।',
          en: 'Practice examinations with clear topic-by-topic accuracy breakdowns.',
        },
      },
      {
        title: { bn: 'কর্মমুখী প্রযুক্তি ও ভাষা দক্ষতা', en: 'Career & Digital Skill Tracks' },
        description: {
          bn: 'প্রোগ্রামিং, ডিজাইন, ডেটা বিশ্লেষণ এবং যোগাযোগ দক্ষতার আধুনিক কোর্স।',
          en: 'Hands-on learning paths in software engineering, design, analytics, and communication.',
        },
      },
    ],
    roadmap: [
      {
        phase: { bn: 'ধাপ ১ (চলমান)', en: 'Phase 1 (Current)' },
        title: { bn: 'লার্নিং প্রোফাইল ফাউন্ডেশন', en: 'Learner Profile Foundation' },
        summary: {
          bn: 'শিক্ষার্থীর একক অ্যাকাউন্ট ও দ্বিভাষিক ইন্টারফেস প্রস্তুত।',
          en: 'Unified learner identity and bilingual reading experience established.',
        },
      },
      {
        phase: { bn: 'ধাপ ২ (আসন্ন)', en: 'Phase 2 (Next)' },
        title: { bn: 'কোর্স ক্যাটালগ ও অনুশীলন কুইজ', en: 'Course Catalog & Practice Quizzes' },
        summary: {
          bn: 'বিষয়ভিত্তিক পাঠ, কুইজ ও অগ্রগতি ড্যাশবোর্ড সংযোজন।',
          en: 'Interactive subject catalogs, timed quizzes, and study progress trackers.',
        },
      },
      {
        phase: { bn: 'ধাপ ৩ (পরিকল্পিত)', en: 'Phase 3 (Planned)' },
        title: { bn: 'লাইভ মেন্টরশিপ ও সার্টিফিকেশন', en: 'Mentorship & Verifiable Certificates' },
        summary: {
          bn: 'শিক্ষক-শিক্ষার্থী প্রশ্নোত্তর এবং দক্ষতা সনদ যাচাই ব্যবস্থা।',
          en: 'Mentor Q&A sessions and verifiable digital skill certificates.',
        },
      },
    ],
    previewHighlights: [
      { bn: 'বাংলা ও ইংরেজি মাধ্যমের জন্য সুস্পষ্ট পাঠ্যবিন্যাস', en: 'Clear bilingual study experience for Bangla & English versions' },
      { bn: 'ড্যাশবোর্ডে শিক্ষার অগ্রগতি ও নোটিফিকেশন সংযোগ', en: 'Integrated study reminders inside the BANGLAVERSE dashboard' },
      { bn: 'মোবাইল ও ডেস্কটপে পাঠযোগ্য আধুনিক টাইপোগ্রাফি', en: 'High-legibility reading ergonomics across mobile and desktop' },
    ],
  },
  {
    slug: 'digital-doctor-khana',
    index: '04',
    name: {
      bn: 'Digital Doctor Khana',
      en: 'Digital Doctor Khana',
    },
    subtitle: {
      bn: 'টেলিমেডিসিন, ডিজিটাল স্বাস্থ্য রেকর্ড ও নির্ভরযোগ্য চিকিৎসা দিকনির্দেশনা',
      en: 'Telemedicine, digital health records & trusted clinical access',
    },
    shortDescription: {
      bn: 'নিবন্ধিত চিকিৎসকের সাথে অনলাইন পরামর্শ, ডিজিটাল প্রেসক্রিপশন সংরক্ষণ এবং প্রাথমিক স্বাস্থ্য সচেতনতা সবার নাগালে আনার উদ্যোগ।',
      en: 'Bringing licensed doctor consultations, organized digital prescriptions, and accessible preventive healthcare guidance to every household.',
    },
    longDescription: {
      bn: 'Digital Doctor Khana শহর ও গ্রামের স্বাস্থ্যসেবার ব্যবধান কমাতে নির্মিত হচ্ছে। নিরাপদ ডেটা সুরক্ষা ও গোপনীয়তা বজায় রেখে অ্যাপয়েন্টমেন্ট বুকিং, রোগের ইতিহাস সংরক্ষণ এবং জরুরি স্বাস্থ্য তথ্যের নির্ভরযোগ্য মাধ্যম তৈরিই এর উদ্দেশ্য।',
      en: 'Digital Doctor Khana aims to bridge the urban-rural healthcare gap with privacy-first appointment booking, structured digital health histories, and verified Bengali health education.',
    },
    targetAudience: {
      bn: 'দেশের সকল নাগরিক, প্রবীণ রোগী, গ্রামীণ পরিবার এবং প্রবাসীদের দেশে থাকা স্বজন',
      en: 'Citizens nationwide, senior patients, rural households, and families supported by diaspora relatives',
    },
    accentHex: '#DC2626',
    imagePath: '/src/assets/images/module_digital_doctor_1795992200889.jpg',
    imageAlt: {
      bn: 'আধুনিক টেলিমেডিসিন কক্ষে ভিডিও কলের মাধ্যমে রোগীকে পরামর্শ দিচ্ছেন একজন চিকিৎসক',
      en: 'Physician conducting a calm remote telemedicine video consultation in a modern clinical suite',
    },
    capabilities: [
      {
        title: { bn: 'নিবন্ধিত চিকিৎসক ডিরেক্টরি ও বুকিং', en: 'Verified Doctor Directory & Booking' },
        description: {
          bn: 'বিভাগ ও বিশেষজ্ঞতা অনুযায়ী চিকিৎসক খোঁজা এবং সময় নির্ধারণ।',
          en: 'Search specialists by department and schedule structured tele-consultations.',
        },
      },
      {
        title: { bn: 'ব্যক্তিগত ডিজিটাল হেলথ ভল্ট', en: 'Private Digital Health Vault' },
        description: {
          bn: 'প্রেসক্রিপশন, ল্যাব রিপোর্ট ও টিকার ইতিহাস সুরক্ষিতভাবে সংরক্ষণ।',
          en: 'RLS-protected storage for prescriptions, lab summaries, and family health timelines.',
        },
      },
      {
        title: { bn: 'বাংলায় প্রাথমিক স্বাস্থ্য গাইড', en: 'Preventive Health Library' },
        description: {
          bn: 'মাতৃস্বাস্থ্য, পুষ্টি, ডায়াবেটিস ও জরুরি প্রাথমিক চিকিৎসার নির্ভরযোগ্য তথ্য।',
          en: 'Accessible Bengali and English guidance on maternal care, nutrition, and chronic wellness.',
        },
      },
    ],
    roadmap: [
      {
        phase: { bn: 'ধাপ ১ (চলমান)', en: 'Phase 1 (Current)' },
        title: { bn: 'সুরক্ষিত অ্যাকাউন্ট ও গোপনীয়তা কাঠামো', en: 'Privacy-First Account Layer' },
        summary: {
          bn: 'কঠোর Row Level Security ও ব্যক্তিগত প্রোফাইল ভিত্তি প্রস্তুত।',
          en: 'Strict Row Level Security and private account foundation established.',
        },
      },
      {
        phase: { bn: 'ধাপ ২ (আসন্ন)', en: 'Phase 2 (Next)' },
        title: { bn: 'চিকিৎসক অনুসন্ধান ও অ্যাপয়েন্টমেন্ট', en: 'Specialist Directory & Scheduling' },
        summary: {
          bn: 'বিভাগভিত্তিক চিকিৎসক প্রোফাইল এবং স্লট বুকিং ব্যবস্থা।',
          en: 'Department filtering, clinician profiles, and appointment slot booking.',
        },
      },
      {
        phase: { bn: 'ধাপ ৩ (পরিকল্পিত)', en: 'Phase 3 (Planned)' },
        title: { bn: 'ডিজিটাল প্রেসক্রিপশন ও ফলো-আপ', en: 'Digital Prescriptions & Follow-Ups' },
        summary: {
          bn: 'ওষুধের রিমাইন্ডার এবং নিরাপদ ফলো-আপ রেকর্ড ব্যবস্থাপনা।',
          en: 'Medication reminders and structured post-consultation record keeping.',
        },
      },
    ],
    previewHighlights: [
      { bn: 'রোগীর তথ্যের সর্বোচ্চ গোপনীয়তার জন্য RLS-ভিত্তিক সুরক্ষা', en: 'Strict RLS-backed privacy architecture for health profiles' },
      { bn: 'জরুরি মুহূর্তে সহজ বাংলা নেভিগেশন ও স্পষ্ট টাইপোগ্রাফি', en: 'Calm, high-contrast Bengali UI designed for clarity under stress' },
      { bn: 'Probashi Connect-এর মাধ্যমে প্রবাস থেকে পরিবারের স্বাস্থ্যসেবা সমন্বয়', en: 'Designed to pair with Probashi Connect for family care from abroad' },
    ],
  },
];

export const DEMO_STATISTICS: StatItem[] = [
  {
    id: 'districts',
    value: { bn: '৬৪', en: '64' },
    label: { bn: 'পরিকল্পিত জেলা কাভারেজ', en: 'Target District Coverage' },
    context: { bn: 'সমগ্র বাংলাদেশের ৮ বিভাগ জুড়ে · নমুনা লক্ষ্যমাত্রা', en: 'Across all 8 divisions · Target scope' },
  },
  {
    id: 'modules',
    value: { bn: '০৪', en: '04' },
    label: { bn: 'মূল ডিজিটাল সেবা মডিউল', en: 'Core Ecosystem Modules' },
    context: { bn: 'একটি সমন্বিত ফাউন্ডেশনে যুক্ত · সক্রিয় রোডম্যাপ', en: 'Unified on one foundation · Active architecture' },
  },
  {
    id: 'languages',
    value: { bn: '০২', en: '02' },
    label: { bn: 'পূর্ণাঙ্গ ভাষা সমর্থন', en: 'Full Native Languages' },
    context: { bn: 'বাংলা (ডিফল্ট) এবং ইংরেজি · তাৎক্ষণিক পরিবর্তন', en: 'Bengali (default) & English · Instant switch' },
  },
  {
    id: 'tables',
    value: { bn: '১০০%', en: '100%' },
    label: { bn: 'RLS সুরক্ষিত ডেটাবেজ নীতি', en: 'RLS-Protected Schema Tables' },
    context: { bn: '৪টি কোর Supabase টেবিল · প্রস্তুত মাইগ্রেশন', en: '4 core Supabase tables · Ready migration' },
  },
];

export const LATEST_UPDATES: UpdateItem[] = [
  {
    id: 'upd-foundation-launch',
    category: 'platform',
    date: { bn: 'নভেম্বর ২০২৬', en: 'November 2026' },
    title: {
      bn: 'BANGLAVERSE ফাউন্ডেশন ও দ্বিভাষিক আর্কিটেকচার উন্মুক্ত',
      en: 'BANGLAVERSE foundation and bilingual architecture released',
    },
    summary: {
      bn: 'বাংলা-প্রথম ইন্টারফেস, অ্যানিমেটেড স্প্ল্যাশ স্ক্রিন, Supabase অথেনটিকেশন ফাউন্ডেশন এবং চারটি মডিউলের ক্লিন রাউটিং সম্পন্ন হয়েছে।',
      en: 'Bengali-first interface, animated splash screen, Supabase Auth foundation, and clean routing for all four pillars are now live.',
    },
    isDemo: true,
  },
  {
    id: 'upd-gramverse-blueprint',
    category: 'modules',
    date: { bn: 'নভেম্বর ২০২৬', en: 'November 2026' },
    title: {
      bn: 'GRAMVERSE গ্রামীণ ডিজিটাল মার্কেটপ্লেসের রূপরেখা প্রস্তুত',
      en: 'GRAMVERSE rural marketplace blueprint published',
    },
    summary: {
      bn: 'জেলা-ভিত্তিক কৃষি বাজারদর এবং স্থানীয় উদ্যোক্তাদের পণ্য প্রদর্শনের পরবর্তী ধাপের নকশা চূড়ান্ত করা হয়েছে।',
      en: 'Next-phase blueprint finalized for district farmgate price tracking and direct rural entrepreneur listings.',
    },
    relatedModule: 'gramverse',
    isDemo: true,
  },
  {
    id: 'upd-probashi-directory',
    category: 'community',
    date: { bn: 'অক্টোবর ২০২৬', en: 'October 2026' },
    title: {
      bn: 'Probashi Connect কনস্যুলার ও কমিউনিটি গাইড কাঠামো',
      en: 'Probashi Connect consular and diaspora hub structure',
    },
    summary: {
      bn: 'বিশ্বজুড়ে বাংলাদেশি প্রবাসীদের জন্য যাচাইকৃত দূতাবাস ডিরেক্টরি ও পারিবারিক সহায়তা সংযোগের কাঠামো তৈরি হয়েছে।',
      en: 'Initial architecture established for verified embassy directories, remittance guidance, and family care links.',
    },
    relatedModule: 'probashi-connect',
    isDemo: true,
  },
  {
    id: 'upd-doctor-security',
    category: 'modules',
    date: { bn: 'অক্টোবর ২০২৬', en: 'October 2026' },
    title: {
      bn: 'Digital Doctor Khana ও Porashona 360-এর জন্য RLS নিরাপত্তা স্তর',
      en: 'Row Level Security foundation for Digital Doctor Khana & Porashona 360',
    },
    summary: {
      bn: 'ব্যক্তিগত স্বাস্থ্য ও শিক্ষাতথ্য সুরক্ষিত রাখতে Supabase PostgreSQL-এ কঠোর ব্যবহারকারী-ভিত্তিক নিরাপত্তা নীতি যোগ করা হয়েছে।',
      en: 'Strict user-scoped PostgreSQL Row Level Security policies prepared to protect future health and student records.',
    },
    relatedModule: 'digital-doctor-khana',
    isDemo: true,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-what-is',
    question: {
      bn: 'BANGLAVERSE কী এবং এর লক্ষ্য কী?',
      en: 'What is BANGLAVERSE and what does it aim to solve?',
    },
    answer: {
      bn: 'BANGLAVERSE হলো একটি সমন্বিত দ্বিভাষিক ডিজিটাল ইকোসিস্টেম, যা একটি একক নিরাপদ প্ল্যাটফর্মে GRAMVERSE (গ্রামীণ বাণিজ্য), Probashi Connect (প্রবাসী সেবা), Porashona 360 (স্মার্ট শিক্ষা) এবং Digital Doctor Khana (টেলিমেডিসিন)-কে যুক্ত করে।',
      en: 'BANGLAVERSE is a unified bilingual digital ecosystem bringing GRAMVERSE (rural commerce), Probashi Connect (diaspora services), Porashona 360 (smart education), and Digital Doctor Khana (telemedicine) together under one secure account.',
    },
  },
  {
    id: 'faq-account-supabase',
    question: {
      bn: 'অ্যাকাউন্ট নিবন্ধন ও লগইন কীভাবে কাজ করে?',
      en: 'How do account registration, login, and the dashboard work?',
    },
    answer: {
      bn: 'অথেনটিকেশন ও ডেটাবেজের জন্য Supabase ব্যবহার করা হয়েছে। আপনার প্রজেক্টে VITE_SUPABASE_URL এবং VITE_SUPABASE_ANON_KEY যুক্ত করে SQL মাইগ্রেশন রান করলেই বাস্তব নিবন্ধন, লগইন, পাসওয়ার্ড রিসেট ও প্রোফাইল ড্যাশবোর্ড সক্রিয় হয়। কনফিগারেশন না থাকলে অ্যাপটি স্বচ্ছভাবে তা জানিয়ে দেয়।',
      en: 'Authentication and database persistence are powered by Supabase. Once you run the included SQL migration and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, real sign-up, login, password reset, and profile dashboards activate automatically. Without credentials, the app transparently displays setup instructions instead of faking login.',
    },
  },
  {
    id: 'faq-bilingual',
    question: {
      bn: 'আমি কি যেকোনো সময় বাংলা ও ইংরেজি ভাষা পরিবর্তন করতে পারব?',
      en: 'Can I switch between Bengali and English at any time?',
    },
    answer: {
      bn: 'হ্যাঁ। উপরের নেভিগেশন বারে এবং ফুটারে থাকা বাংলা / EN সুইচার ব্যবহার করে যেকোনো পেজ থেকেই তাৎক্ষণিকভাবে ভাষা পরিবর্তন করা যায় এবং আপনার পছন্দ ব্রাউজারে সংরক্ষিত থাকে।',
      en: 'Yes. Use the বাংলা / EN toggle in the header or footer from any page to switch immediately. Your language preference is saved automatically in your browser.',
    },
  },
  {
    id: 'faq-modules-rollout',
    question: {
      bn: 'চারটি মূল মডিউলের পূর্ণাঙ্গ ফিচার কবে যুক্ত হবে?',
      en: 'How will full features for the four service modules be added?',
    },
    answer: {
      bn: 'এই সংস্করণটি BANGLAVERSE-এর স্কেলেবল ফাউন্ডেশন। প্রতিটি মডিউলের জন্য আলাদা রাউট ও রেজিস্ট্রি কাঠামো তৈরি থাকায় পরবর্তী ধাপগুলোতে অ্যাপটি পুনরায় তৈরি না করেই পূর্ণাঙ্গ ফিচার যুক্ত করা হবে।',
      en: 'This release establishes the scalable foundation. Each pillar already has its own dedicated route and modular registry entry so upcoming phases can plug in full interactive workflows without rebuilding the platform.',
    },
  },
];

export function getModuleBySlug(slug: string | undefined): ModuleDefinition | undefined {
  return MODULES.find((item) => item.slug === slug);
}
