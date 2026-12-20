import type { Language } from '../types/database';

export interface TranslationDictionary {
  brand: {
    name: string;
    taglineEn: string;
    taglineBn: string;
    developer: string;
    copyright: string;
  };
  splash: {
    loading: string;
    ready: string;
    skip: string;
  };
  nav: {
    home: string;
    about: string;
    services: string;
    explore: string;
    contact: string;
    loginRegister: string;
    dashboard: string;
    menuLabel: string;
    closeMenu: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    searchPlaceholder: string;
    searchButton: string;
    searchNoResults: string;
    searchGroupModules: string;
    searchGroupUpdates: string;
    searchGroupFaq: string;
    exploreCta: string;
    joinCta: string;
    globeCaption: string;
    globeCoords: string;
  };
  services: {
    sectionEyebrow: string;
    sectionTitle: string;
    sectionSubtitle: string;
    exploreButton: string;
    foundationNote: string;
  };
  about: {
    sectionEyebrow: string;
    sectionTitle: string;
    leadParagraph: string;
    bodyParagraph: string;
    pillarsHeading: string;
    pillars: { title: string; detail: string }[];
  };
  ecosystem: {
    sectionEyebrow: string;
    sectionTitle: string;
    sectionSubtitle: string;
    coreHubTitle: string;
    coreHubDesc: string;
    sharedLayers: { index: string; title: string; detail: string }[];
  };
  why: {
    sectionEyebrow: string;
    sectionTitle: string;
    sectionSubtitle: string;
    reasons: { index: string; title: string; detail: string }[];
  };
  stats: {
    sectionEyebrow: string;
    sectionTitle: string;
    demoNoticeTitle: string;
    demoNoticeBody: string;
  };
  updates: {
    sectionEyebrow: string;
    sectionTitle: string;
    demoLabel: string;
    filters: {
      all: string;
      platform: string;
      modules: string;
      community: string;
    };
    readModule: string;
  };
  faq: {
    sectionEyebrow: string;
    sectionTitle: string;
    sectionSubtitle: string;
  };
  contact: {
    sectionEyebrow: string;
    sectionTitle: string;
    sectionSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    topicLabel: string;
    topics: { value: string; label: string }[];
    messageLabel: string;
    messagePlaceholder: string;
    submitButton: string;
    demoNotice: string;
    successTitle: string;
    successBody: string;
    sendAnother: string;
    validationName: string;
    validationEmail: string;
    validationMessage: string;
  };
  footer: {
    description: string;
    navTitle: string;
    modulesTitle: string;
    accountTitle: string;
    loginLink: string;
    registerLink: string;
    dashboardLink: string;
    replaySplash: string;
  };
  modulePage: {
    backHome: string;
    foundationStatus: string;
    audienceLabel: string;
    capabilitiesTitle: string;
    roadmapTitle: string;
    highlightsTitle: string;
    earlyAccessTitle: string;
    earlyAccessDesc: string;
    earlyAccessPlaceholder: string;
    earlyAccessSubmit: string;
    earlyAccessSuccess: string;
    earlyAccessDemoNote: string;
    otherModulesTitle: string;
    openModule: string;
  };
  auth: {
    unconfiguredTitle: string;
    unconfiguredBody: string;
    unconfiguredSteps: string[];
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    forgotTitle: string;
    forgotSubtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    loginButton: string;
    registerButton: string;
    resetButton: string;
    submitting: string;
    forgotLink: string;
    noAccountPrompt: string;
    createAccountLink: string;
    haveAccountPrompt: string;
    signInLink: string;
    backToLogin: string;
    registerSuccess: string;
    resetSuccess: string;
    validationEmail: string;
    validationPassword: string;
    validationName: string;
    validationConfirm: string;
    protectedNoticeTitle: string;
    protectedNoticeBody: string;
  };
  dashboard: {
    title: string;
    breadcrumbHome: string;
    navOverview: string;
    navProfile: string;
    navNotifications: string;
    signOut: string;
    welcomePrefix: string;
    roleLabel: string;
    languageLabel: string;
    accountStatusLabel: string;
    connectedStatus: string;
    quickModulesTitle: string;
    profileTitle: string;
    profileSubtitle: string;
    fullNameLabel: string;
    displayNameLabel: string;
    phoneLabel: string;
    districtLabel: string;
    preferredLangLabel: string;
    bioLabel: string;
    saveProfile: string;
    saving: string;
    profileSaved: string;
    notificationsTitle: string;
    notificationsSubtitle: string;
    notificationsEmpty: string;
    markAsRead: string;
    readStatus: string;
    unreadStatus: string;
    loadingData: string;
  };
}

export const translations: Record<Language, TranslationDictionary> = {
  bn: {
    brand: {
      name: 'BANGLAVERSE',
      taglineEn: 'One Nation. One Digital Universe.',
      taglineBn: 'এক বাংলাদেশ, এক ডিজিটাল বিশ্ব।',
      developer: 'Developed by Dev. E',
      copyright: '© 2026 BANGLAVERSE. All Rights Reserved.',
    },
    splash: {
      loading: 'সব তৈরি হচ্ছে...',
      ready: 'প্রস্তুত',
      skip: 'এড়িয়ে যান',
    },
    nav: {
      home: 'হোম',
      about: 'আমাদের সম্পর্কে',
      services: 'সেবাগুলো',
      explore: 'দেখুন',
      contact: 'যোগাযোগ',
      loginRegister: 'লগইন / অ্যাকাউন্ট খোলা',
      dashboard: 'ড্যাশবোর্ড',
      menuLabel: 'মেনু খুলুন',
      closeMenu: 'মেনু বন্ধ করুন',
    },
    hero: {
      kicker: 'বাংলাদেশের সব সেবা এক জায়গায়',
      headline: 'এক বাংলাদেশ, এক ডিজিটাল বিশ্ব।',
      subheadline:
        'গ্রামের অর্থনীতি, প্রবাসী সংযোগ, আধুনিক শিক্ষা এবং ডিজিটাল স্বাস্থ্যসেবাকে একটি নিরাপদ, বাংলা-ইংরেজি দুই ভাষার প্ল্যাটফর্মে যুক্ত করার সামনের দিনেরমুখী উদ্যোগ।',
      searchPlaceholder: 'সেবা, সেবা বা প্রশ্ন খুঁজুন (যেমন: GRAMVERSE, শিক্ষা, চিকিৎসা)...',
      searchButton: 'খোঁজ',
      searchNoResults: 'আপনার খোঁজের সাথে মিলে এমন কোনো তথ্য পাওয়া যায়নি।',
      searchGroupModules: 'মূল সেবাগুলো',
      searchGroupUpdates: 'নতুন আপডেট',
      searchGroupFaq: 'সাধারণ প্রশ্ন',
      exploreCta: 'সেবাগুলো দেখুন',
      joinCta: 'BANGLAVERSE-এ যোগ দিন',
      globeCaption: 'ঢাকা থেকে সারা বিশ্বে ডিজিটাল নেটওয়ার্ক',
      globeCoords: '23.8103° N · 90.4125° E',
    },
    services: {
      sectionEyebrow: 'চারটি মূল স্তম্ভ',
      sectionTitle: 'একটি অ্যাকাউন্টে চারটি জাতীয় ডিজিটাল সেবা',
      sectionSubtitle:
        'প্রতিটি সেবা আলাদা, কিন্তু সব একসাথেই আছে — ধাপে ধাপে নতুন সেবা যোগ করা যাবে।',
      exploreButton: 'বিস্তারিত দেখুন',
      foundationNote: 'ফাউন্ডেশন প্রিভিউ',
    },
    about: {
      sectionEyebrow: 'আমাদের সম্পর্কে',
      sectionTitle: 'মানুষের জন্য সেরা মানের ডিজিটাল ব্যবস্থা',
      leadParagraph:
        'BANGLAVERSE শুধু একটি ওয়েবসাইট নয়—এটি বাংলাদেশের মানুষের প্রতিদিনের দরকারকে এক ছাদের নিচে আনার জন্য পরিকল্পিত একটি অনেক দিনের ডিজিটাল সব সেবা।',
      bodyParagraph:
        'গ্রাম থেকে শহর এবং প্রবাসের যেকোনো প্রান্ত থেকে যেন বাংলা ও ইংরেজি উভয় ভাষায় ভরসা করা যায় এমন ডিজিটাল সেবা পাওয়া যায়, সেই লক্ষ্য নিয়েই আমাদের ফাউন্ডেশন আর্কিটেকচার তৈরি করা হয়েছে।',
      pillarsHeading: 'আমাদের মূল নীতিমালা',
      pillars: [
        {
          title: 'সবার জন্য সহজে ব্যবহার',
          detail: 'মোবাইল-প্রথম ডিজাইন ও সহজ বাংলা ইন্টারফেস, যাতে দেশের যেকোনো প্রান্তের মানুষ আরামে ব্যবহার করতে পারেন।',
        },
        {
          title: 'সত্যি কথা ও ভরসা',
          detail: 'কোনো ভুল তথ্য নয়—আসল ডেটাবেজ যুক্ত না হওয়া পর্যন্ত প্রতিটি উদাহরণের তথ্য পরিষ্কার করে লেখা থাকে।',
        },
        {
          title: 'বাড়ানো যাবে এমন ব্যবস্থা',
          detail: 'সামনের চারটি ধাপে GRAMVERSE, Probashi Connect, Porashona 360 এবং Digital Doctor Khana আগের ব্যবস্থা না ভেঙে যুক্ত হবে।',
        },
      ],
    },
    ecosystem: {
      sectionEyebrow: 'আমাদের সব সেবা',
      sectionTitle: 'একটাই অ্যাকাউন্ট, চারটি সেবা একসাথে',
      sectionSubtitle:
        'আলাদা আলাদা অ্যাপের ঝামেলা ছাড়াই একটি নিরাপদ প্রোফাইল, কার কী অনুমতি, সেই ব্যবস্থা ও নোটিফিকেশনের মাধ্যমে সব সেবা যুক্ত থাকবে।',
      coreHubTitle: 'BANGLAVERSE কোর ফাউন্ডেশন',
      coreHubDesc:
        'একটাই অথেনটিকেশন, বাংলা-ইংরেজি দুই ভাষার প্রোফাইল, অনুমতি অনুযায়ী নিরাপত্তা এবং রিয়েল-টাইম নোটিফিকেশন।',
      sharedLayers: [
        {
          index: '০১',
          title: 'একটাই নাগরিক প্রোফাইল',
          detail: 'একবার অ্যাকাউন্ট খুললেই চারটি সেবাের নিজের তথ্য, জেলা ও ভাষার পছন্দ সেভ।',
        },
        {
          index: '০২',
          title: 'রোল ও নিরাপত্তা নীতি',
          detail: 'PostgreSQL Row Level Security (RLS) ভিত্তিক সুরক্ষা, যাতে প্রতিটি ব্যবহারকারীর তথ্য শুধু তাঁর হাতেই থাকে।',
        },
        {
          index: '০৩',
          title: 'সব নোটিফিকেশন এক জায়গায়',
          detail: 'কৃষি বাজার, প্রবাসী সতর্কতা, পরীক্ষার সময় ও চিকিৎসকের অ্যাপয়েন্টমেন্ট আপডেট এক জায়গায়।',
        },
      ],
    },
    why: {
      sectionEyebrow: 'কেন BANGLAVERSE',
      sectionTitle: 'আন্তর্জাতিক মান ও দেশের মানুষের জীবনের সমন্বয়',
      sectionSubtitle:
        'দ্রুত চলা, নিরাপত্তা এবং বাংলা ভাষার প্রতি যত্ন নিয়ে প্রতিটি অংশের তৈরি করা হয়েছে।',
      reasons: [
        {
          index: '01.',
          title: 'পুরো বাংলা-ইংরেজি দুই ভাষার অভিজ্ঞতা',
          detail: 'বাংলা ও ইংরেজি—উভয় ভাষার জন্য আলাদা টাইপোগ্রাফি, কেন্দ্রীভূত অভিধান এবং সাথে সাথে ভাষা পরিবর্তনের সুবিধা।',
        },
        {
          index: '02.',
          title: 'নিরাপত্তা-প্রথম ডেটা আর্কিটেকচার',
          detail: 'কোনো গোপন চাবি ফ্রন্টএন্ডে থাকে না; Supabase Auth ও কড়া RLS নীতির মাধ্যমে প্রতিটি টেবিল নিরাপদ।',
        },
        {
          index: '03.',
          title: 'ধীর ইন্টারনেটেও দ্রুত লোডিং',
          detail: 'মোবাইল-প্রথম রেসপনসিভ লেআউট এবং রিডিউসড-মোশন অ্যাক্সেসিবিলিটি সমর্থন, যা ধীর নেটেও ভালো চলে।',
        },
        {
          index: '04.',
          title: 'সামনের দিনের সেবাের জন্য প্রস্তুত',
          detail: 'সেবাার রেজিস্ট্রি ও ক্লিন রাউটিং কাঠামো থাকায় পরের প্রতিটি সেবা সরাসরি বর্তমান অ্যাপে যুক্ত করা যাবে।',
        },
      ],
    },
    stats: {
      sectionEyebrow: 'আমাদের লক্ষ্য',
      sectionTitle: 'আমাদের লক্ষ্যের সংখ্যা ও লক্ষ্য',
      demoNoticeTitle: 'উদাহরণের তথ্য (Demo Data)',
      demoNoticeBody:
        'নিচের সংখ্যাগুলো ফাউন্ডেশন পর্যায়ে প্রিভিউ ও লক্ষ্য হিসেবে দেখানো হচ্ছে; লাইভ Supabase ডেটাবেজ যুক্ত হলে আসল পরিসংখ্যান যুক্ত হবে।',
    },
    updates: {
      sectionEyebrow: 'নতুন আপডেট',
      sectionTitle: 'প্ল্যাটফর্মের কতদূর এগোলো ও খবর',
      demoLabel: 'নমুনা খবর · Demo',
      filters: {
        all: 'সবগুলো',
        platform: 'প্ল্যাটফর্ম',
        modules: 'সেবা',
        community: 'কমিউনিটি',
      },
      readModule: 'সেবা দেখুন',
    },
    faq: {
      sectionEyebrow: 'সাধারণ প্রশ্ন',
      sectionTitle: 'BANGLAVERSE সম্পর্কে বারবার করা প্রশ্ন',
      sectionSubtitle: 'আমাদের ফাউন্ডেশন, অ্যাকাউন্ট নিরাপত্তা এবং আসন্ন চারটি সেবা সম্পর্কে বিস্তারিত জানুন।',
    },
    contact: {
      sectionEyebrow: 'যোগাযোগ',
      sectionTitle: 'আপনার মতামত বা একসাথে কাজ করাের প্রস্তাব পাঠান',
      sectionSubtitle:
        'BANGLAVERSE সব সেবা সম্পর্কে যেকোনো প্রশ্ন, পরামর্শ বা সহযোগিতার জন্য নিচের ফর্মটি লিখে পাঠান।',
      nameLabel: 'পুরো নাম',
      namePlaceholder: 'আপনার নাম লিখুন',
      emailLabel: 'ইমেইল ঠিকানা',
      emailPlaceholder: 'you@example.com',
      topicLabel: 'বিষয় বেছে নিন',
      topics: [
        { value: 'general', label: 'সাধারণ জিজ্ঞাসা' },
        { value: 'partnership', label: 'একসাথে কাজ করা ও সহযোগিতা' },
        { value: 'modules', label: 'সেবা সম্পর্কিত পরামর্শ' },
        { value: 'support', label: 'টেকনিক্যাল সাহায্য' },
      ],
      messageLabel: 'বার্তা',
      messagePlaceholder: 'আপনার বার্তা বিস্তারিত লিখুন...',
      submitButton: 'বার্তা পাঠান',
      demoNotice: 'ফাউন্ডেশন প্রিভিউ মোড: এই ফর্মটি ব্রাউজারে যাচাই সম্পন্ন করে; ব্যাকএন্ড ইমেইল সার্ভিস যুক্ত হলে সরাসরি সেভ করা হবে।',
      successTitle: 'আপনার বার্তা পেয়েছি (প্রিভিউ নিশ্চিতকরণ)',
      successBody: 'ধন্যবাদ! আপনার বার্তাটি এই ব্রাউজারেই যাচাই করা হয়েছে। লাইভ সাইটে ইমেইল বা Supabase যুক্ত হলে এটি সরাসরি টিমের কাছে পৌঁছাবে।',
      sendAnother: 'আরেকটি বার্তা পাঠান',
      validationName: 'দয়া করে অন্তত ২ অক্ষরের নাম লিখুন।',
      validationEmail: 'দয়া করে একটি সঠিক ইমেইল ঠিকানা দিন।',
      validationMessage: 'দয়া করে অন্তত ১০ অক্ষরের বার্তা লিখুন।',
    },
    footer: {
      description:
        'এক বাংলাদেশ, এক ডিজিটাল বিশ্ব। গ্রামের কেনাবেচা, প্রবাসী সেবা, আধুনিক শিক্ষা ও ডাক্তার দেখানোর একসাথে ডিজিটাল প্ল্যাটফর্ম।',
      navTitle: 'মেনু',
      modulesTitle: 'আমাদের সেবাগুলো',
      accountTitle: 'অ্যাকাউন্ট',
      loginLink: 'লগইন করুন',
      registerLink: 'নতুন অ্যাকাউন্ট তৈরি',
      dashboardLink: 'আমার ড্যাশবোর্ড',
      replaySplash: 'শুরুর অ্যানিমেশন দেখুন',
    },
    modulePage: {
      backHome: 'হোমে ফিরে যান',
      foundationStatus: 'ফাউন্ডেশন প্রিভিউ · পরের ধাপে পুরো সেবা যুক্ত হবে',
      audienceLabel: 'কাদের জন্য',
      capabilitiesTitle: 'যা যা সুবিধা থাকবে',
      roadmapTitle: 'কাজের ধাপগুলো',
      highlightsTitle: 'আগে থেকে দেখুন (নমুনা)',
      earlyAccessTitle: 'সেবা চালু হলে খবর পেতে ইমেইল দিন',
      earlyAccessDesc: 'এই সেবাটি পুরোভাবে চালু হলে জানতে আপনার ইমেইল দিন।',
      earlyAccessPlaceholder: 'আপনার ইমেইল ঠিকানা',
      earlyAccessSubmit: 'খবর পেতে চাই',
      earlyAccessSuccess: 'আপনার আগ্রহ এলাকার প্রিভিউ তালিকায় সেভ করা হয়েছে।',
      earlyAccessDemoNote: 'নমুনা ইন্টারেক্টিভ ফর্ম — Supabase টেবিল যুক্ত হলে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।',
      otherModulesTitle: 'অন্যান্য BANGLAVERSE সেবা',
      openModule: 'বিস্তারিত দেখুন',
    },
    auth: {
      unconfiguredTitle: 'Supabase সংযোগ এখনো কনফিগার করা হয়নি',
      unconfiguredBody:
        'বাস্তব অ্যাকাউন্ট খোলা, লগইন ও ডেটাবেজ ব্যবহারের জন্য আপনার নিজস্ব Supabase প্রজেক্টের পাবলিক এনভায়রনমেন্ট ভ্যারিয়েবল যোগ করুন। আমরা কখনোই নকল লগইন দেখাই না।',
      unconfiguredSteps: [
        'Supabase ড্যাশবোর্ডে SQL Editor খুলে supabase/migrations/20260101000000_banglaverse_foundation.sql রান করুন।',
        'প্রজেক্টের এনভায়রনমেন্টে মূল URL (https://PROJECT_REF.supabase.co) হিসেবে VITE_SUPABASE_URL এবং Publishable/Anon Key হিসেবে VITE_SUPABASE_ANON_KEY (অথবা VITE_SUPABASE_PUBLISHABLE_KEY) যুক্ত করুন।',
        'অ্যাপটি আবার লোড করলে অ্যাকাউন্ট খোলা, লগইন, পাসওয়ার্ড রিসেট এবং ড্যাশবোর্ড সরাসরি চালু হবে।',
      ],
      loginTitle: 'BANGLAVERSE-এ লগইন করুন',
      loginSubtitle: 'একটি অ্যাকাউন্ট দিয়ে আপনার ড্যাশবোর্ড এবং সব সব সেবা সেবা পরিচালনা করুন।',
      registerTitle: 'নতুন BANGLAVERSE অ্যাকাউন্ট তৈরি করুন',
      registerSubtitle: 'কয়েক সেকেন্ডেই আপনার নাগরিক প্রোফাইল শুরু করুন।',
      forgotTitle: 'পাসওয়ার্ড ভুলে গেলে',
      forgotSubtitle: 'আপনার অ্যাকাউন্ট খোলা ইমেইল লিখুন; পাসওয়ার্ড রিসেট লিংক পাঠানো হবে।',
      fullNameLabel: 'পুরো নাম',
      fullNamePlaceholder: 'যেমন: তানভীর আহমেদ',
      emailLabel: 'ইমেইল ঠিকানা',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'পাসওয়ার্ড',
      passwordPlaceholder: 'অন্তত ৮ অক্ষরের পাসওয়ার্ড',
      confirmPasswordLabel: 'পাসওয়ার্ড নিশ্চিত করুন',
      confirmPasswordPlaceholder: 'আবার পাসওয়ার্ড লিখুন',
      loginButton: 'লগইন করুন',
      registerButton: 'অ্যাকাউন্ট তৈরি করুন',
      resetButton: 'রিসেট লিংক পাঠান',
      submitting: 'অপেক্ষা করুন...',
      forgotLink: 'পাসওয়ার্ড ভুলে গেছেন?',
      noAccountPrompt: 'এখনো অ্যাকাউন্ট নেই?',
      createAccountLink: 'অ্যাকাউন্ট খুলুন',
      haveAccountPrompt: 'আগেই অ্যাকাউন্ট আছে?',
      signInLink: 'লগইন করুন',
      backToLogin: 'লগইন পেজে ফিরে যান',
      registerSuccess: 'অ্যাকাউন্ট খোলা সফল হয়েছে! দয়া করে আপনার ইমেইল ইনবক্স যাচাই করুন অথবা লগইন করুন।',
      resetSuccess: 'পাসওয়ার্ড রিসেট নির্দেশনা আপনার ইমেইলে পাঠানো হয়েছে।',
      validationEmail: 'সঠিক ইমেইল ঠিকানা লিখুন।',
      validationPassword: 'পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে।',
      validationName: 'দয়া করে আপনার পুরো নাম লিখুন।',
      validationConfirm: 'দুটি পাসওয়ার্ড মেলেনি।',
      protectedNoticeTitle: 'নিরাপদ ড্যাশবোর্ড অ্যাক্সেস',
      protectedNoticeBody: 'ড্যাশবোর্ড দেখার জন্য Supabase সংযোগ এবং বৈধ সেশন প্রয়োজন।',
    },
    dashboard: {
      title: 'ব্যবহারকারী ড্যাশবোর্ড',
      breadcrumbHome: 'BANGLAVERSE',
      navOverview: 'এক নজরে',
      navProfile: 'প্রোফাইল',
      navNotifications: 'নোটিফিকেশন',
      signOut: 'লগআউট',
      welcomePrefix: 'স্বাগতম,',
      roleLabel: 'অ্যাকাউন্ট ভূমিকা',
      languageLabel: 'নির্বাচিত ভাষা',
      accountStatusLabel: 'লগইন অবস্থা',
      connectedStatus: 'চালু Supabase সেশন',
      quickModulesTitle: 'আপনার সব সেবা সেবাগুলো',
      profileTitle: 'প্রোফাইল তথ্য',
      profileSubtitle: 'আপনার নিজের তথ্য আপডেট করুন যা চারটি সেবােই ব্যবহৃত হবে।',
      fullNameLabel: 'পুরো নাম',
      displayNameLabel: 'দেখানোর নাম',
      phoneLabel: 'মোবাইল নম্বর',
      districtLabel: 'জেলা',
      preferredLangLabel: 'পছন্দের ভাষা',
      bioLabel: 'নিজের সম্পর্কে অল্প কথা',
      saveProfile: 'সেভ করুন',
      saving: 'সেভ হচ্ছে...',
      profileSaved: 'আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে।',
      notificationsTitle: 'নোটিফিকেশনসমূহ',
      notificationsSubtitle: 'প্ল্যাটফর্ম ও সেবা থেকে পাওয়া নতুন বার্তা।',
      notificationsEmpty: 'এই মুহূর্তে কোনো নতুন নোটিফিকেশন নেই।',
      markAsRead: 'পড়া হয়েছে চিহ্নিত করুন',
      readStatus: 'পড়া হয়েছে',
      unreadStatus: 'নতুন',
      loadingData: 'ডেটা লোড হচ্ছে...',
    },
  },
  en: {
    brand: {
      name: 'BANGLAVERSE',
      taglineEn: 'One Nation. One Digital Universe.',
      taglineBn: 'এক বাংলাদেশ, এক ডিজিটাল বিশ্ব।',
      developer: 'Developed by Dev. E',
      copyright: '© 2026 BANGLAVERSE. All Rights Reserved.',
    },
    splash: {
      loading: 'Initializing digital ecosystem...',
      ready: 'Ready',
      skip: 'Skip',
    },
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Services',
      explore: 'Explore',
      contact: 'Contact',
      loginRegister: 'Login / Register',
      dashboard: 'Dashboard',
      menuLabel: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      kicker: "Bangladesh's Unified Digital Ecosystem",
      headline: 'One Nation. One Digital Universe.',
      subheadline:
        'A secure, bilingual digital foundation uniting rural commerce, global diaspora services, modern education, and telemedicine under one roof.',
      searchPlaceholder: 'Search modules, updates, or FAQs (e.g., GRAMVERSE, health, education)...',
      searchButton: 'Search',
      searchNoResults: 'No matching services, updates, or answers found.',
      searchGroupModules: 'Core Services',
      searchGroupUpdates: 'Latest Updates',
      searchGroupFaq: 'FAQ',
      exploreCta: 'Explore BANGLAVERSE',
      joinCta: 'Join BANGLAVERSE',
      globeCaption: 'Digital network anchored in Dhaka, reaching worldwide',
      globeCoords: '23.8103° N · 90.4125° E',
    },
    services: {
      sectionEyebrow: 'Four Core Pillars',
      sectionTitle: 'Four national digital services, one unified platform',
      sectionSubtitle:
        'Each module is built on an extensible shared architecture so full workflows can be added seamlessly in upcoming phases.',
      exploreButton: 'Explore',
      foundationNote: 'Foundation Preview',
    },
    about: {
      sectionEyebrow: 'About BANGLAVERSE',
      sectionTitle: 'Citizen-first digital infrastructure built to international standards',
      leadParagraph:
        'BANGLAVERSE is a long-term digital ecosystem designed to bring essential everyday services for Bangladeshis—at home and abroad—into one cohesive, trustworthy platform.',
      bodyParagraph:
        'From rural entrepreneurs and students to expatriate families and patients seeking clinical guidance, this foundation establishes shared bilingual design, security, and scalability from day one.',
      pillarsHeading: 'Guiding Principles',
      pillars: [
        {
          title: 'Universal Accessibility',
          detail: 'Mobile-first layouts and clear Bengali and English typography built for reliable performance across every district.',
        },
        {
          title: 'Radical Honesty',
          detail: 'No fabricated metrics or fake backends—preview data is clearly labeled until live Supabase services are connected.',
        },
        {
          title: 'Modular Expansion',
          detail: 'Clean routing and registry architecture let GRAMVERSE, Probashi Connect, Porashona 360, and Digital Doctor Khana grow without rebuilding.',
        },
      ],
    },
    ecosystem: {
      sectionEyebrow: 'Our Digital Ecosystem',
      sectionTitle: 'One citizen identity across four connected pillars',
      sectionSubtitle:
        'Instead of fragmented logins and disconnected apps, BANGLAVERSE connects every module through a single profile, permission, and notification layer.',
      coreHubTitle: 'BANGLAVERSE Core Foundation',
      coreHubDesc:
        'Unified authentication, bilingual profiles, role-based access control, and cross-module notifications.',
      sharedLayers: [
        {
          index: '01',
          title: 'Unified Citizen Profile',
          detail: 'Register once to keep your name, district, and language preference consistent across every module.',
        },
        {
          index: '02',
          title: 'Role & Row-Level Security',
          detail: 'PostgreSQL Row Level Security (RLS) ensures personal records stay strictly scoped to the authenticated account.',
        },
        {
          index: '03',
          title: 'Shared Notification Center',
          detail: 'Receive marketplace alerts, diaspora advisories, study reminders, and clinical updates in one inbox.',
        },
      ],
    },
    why: {
      sectionEyebrow: 'Why BANGLAVERSE',
      sectionTitle: 'International engineering discipline rooted in local reality',
      sectionSubtitle:
        'Every architectural choice prioritizes speed, privacy, bilingual clarity, and multi-phase growth.',
      reasons: [
        {
          index: '01.',
          title: 'True Bilingual Foundation',
          detail: 'Dedicated Bengali and English typography, centralized dictionaries, and persistent one-click language switching.',
        },
        {
          index: '02.',
          title: 'Security-First Data Layer',
          detail: 'Zero secret keys in frontend bundles; ready for Supabase Auth and strict database RLS policies across all tables.',
        },
        {
          index: '03.',
          title: 'Fast & Accessible Everywhere',
          detail: 'Lightweight animations with reduced-motion compliance and responsive layouts tuned for mobile and desktop viewports.',
        },
        {
          index: '04.',
          title: 'Built for Subsequent Modules',
          detail: 'Dedicated module routes and shared contexts allow the next four development phases to plug in cleanly.',
        },
      ],
    },
    stats: {
      sectionEyebrow: 'Ecosystem Scope',
      sectionTitle: 'Planned reach and foundation benchmarks',
      demoNoticeTitle: 'Demo Data',
      demoNoticeBody:
        'The figures below are clearly marked preview/target benchmarks for the foundation phase. Live figures will populate once your Supabase instance is active.',
    },
    updates: {
      sectionEyebrow: 'Latest Updates',
      sectionTitle: 'Platform milestones and announcements',
      demoLabel: 'Demo Preview',
      filters: {
        all: 'All',
        platform: 'Platform',
        modules: 'Modules',
        community: 'Community',
      },
      readModule: 'Open module',
    },
    faq: {
      sectionEyebrow: 'FAQ',
      sectionTitle: 'Frequently asked questions about BANGLAVERSE',
      sectionSubtitle: 'Learn how the foundation works, how Supabase connects, and how the four modules will roll out.',
    },
    contact: {
      sectionEyebrow: 'Contact',
      sectionTitle: 'Share feedback or propose a partnership',
      sectionSubtitle:
        'Have questions about the BANGLAVERSE roadmap, institutional collaboration, or technical setup? Send us a message.',
      nameLabel: 'Full name',
      namePlaceholder: 'Enter your full name',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@example.com',
      topicLabel: 'Topic',
      topics: [
        { value: 'general', label: 'General inquiry' },
        { value: 'partnership', label: 'Institutional partnership' },
        { value: 'modules', label: 'Module feedback' },
        { value: 'support', label: 'Technical support' },
      ],
      messageLabel: 'Message',
      messagePlaceholder: 'Write your message here...',
      submitButton: 'Send message',
      demoNotice: 'Foundation preview mode: this form validates input locally; connect a mail or Supabase endpoint to persist submissions.',
      successTitle: 'Message validated (Preview confirmation)',
      successBody: 'Thank you for reaching out. Your inquiry passed client-side validation and will route directly to the BANGLAVERSE team once a backend endpoint is attached.',
      sendAnother: 'Send another message',
      validationName: 'Please enter a name with at least 2 characters.',
      validationEmail: 'Please enter a valid email address.',
      validationMessage: 'Please enter a message with at least 10 characters.',
    },
    footer: {
      description:
        'One Nation. One Digital Universe. A unified bilingual digital ecosystem connecting rural commerce, diaspora services, smart education, and telemedicine.',
      navTitle: 'Navigation',
      modulesTitle: 'Service Modules',
      accountTitle: 'Account',
      loginLink: 'Sign in',
      registerLink: 'Create account',
      dashboardLink: 'User dashboard',
      replaySplash: 'Replay splash intro',
    },
    modulePage: {
      backHome: 'Back to homepage',
      foundationStatus: 'Foundation Preview · Full module workflows arrive in upcoming phases',
      audienceLabel: 'Designed for',
      capabilitiesTitle: 'Planned Core Capabilities',
      roadmapTitle: 'Rollout Roadmap',
      highlightsTitle: 'Preview Highlights (Demo Blueprint)',
      earlyAccessTitle: 'Get notified when this module launches',
      earlyAccessDesc: 'Leave your email to register interest for the upcoming full module release.',
      earlyAccessPlaceholder: 'Enter your email address',
      earlyAccessSubmit: 'Register interest',
      earlyAccessSuccess: 'Interest recorded in local preview state.',
      earlyAccessDemoNote: 'Interactive preview form — will persist directly to Supabase once connected.',
      otherModulesTitle: 'Explore Other BANGLAVERSE Modules',
      openModule: 'View module',
    },
    auth: {
      unconfiguredTitle: 'Supabase is not configured yet',
      unconfiguredBody:
        'To enable live registration, login, password recovery, and database persistence, connect your own Supabase project via environment variables. Authentication is never simulated when credentials are missing.',
      unconfiguredSteps: [
        'Run supabase/migrations/20260101000000_banglaverse_foundation.sql inside your Supabase SQL Editor.',
        'Add VITE_SUPABASE_URL (root URL: https://PROJECT_REF.supabase.co, without /rest/v1 or /auth/v1) and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY) to your environment configuration.',
        'Reload the application to activate live sign-up, login, password reset, and user dashboards.',
      ],
      loginTitle: 'Sign in to BANGLAVERSE',
      loginSubtitle: 'Access your unified profile, notifications, and ecosystem modules.',
      registerTitle: 'Create your BANGLAVERSE account',
      registerSubtitle: 'Set up one bilingual account for all four national digital services.',
      forgotTitle: 'Reset your password',
      forgotSubtitle: 'Enter your registered email address and we will send a password recovery link.',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'e.g., Tanvir Ahmed',
      emailLabel: 'Email address',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Minimum 8 characters',
      confirmPasswordLabel: 'Confirm password',
      confirmPasswordPlaceholder: 'Re-enter your password',
      loginButton: 'Sign in',
      registerButton: 'Create account',
      resetButton: 'Send reset link',
      submitting: 'Please wait...',
      forgotLink: 'Forgot password?',
      noAccountPrompt: 'New to BANGLAVERSE?',
      createAccountLink: 'Create an account',
      haveAccountPrompt: 'Already have an account?',
      signInLink: 'Sign in',
      backToLogin: 'Back to sign in',
      registerSuccess: 'Account created. Please check your inbox to confirm your email or sign in.',
      resetSuccess: 'Password recovery instructions have been sent to your email.',
      validationEmail: 'Please enter a valid email address.',
      validationPassword: 'Password must be at least 8 characters long.',
      validationName: 'Please enter your full name.',
      validationConfirm: 'Passwords do not match.',
      protectedNoticeTitle: 'Protected Dashboard Route',
      protectedNoticeBody: 'An active Supabase connection and authenticated session are required to access the user dashboard.',
    },
    dashboard: {
      title: 'User Dashboard',
      breadcrumbHome: 'BANGLAVERSE',
      navOverview: 'Overview',
      navProfile: 'Profile',
      navNotifications: 'Notifications',
      signOut: 'Sign out',
      welcomePrefix: 'Welcome,',
      roleLabel: 'Account Role',
      languageLabel: 'Active Language',
      accountStatusLabel: 'Authentication Status',
      connectedStatus: 'Active Supabase Session',
      quickModulesTitle: 'Your Ecosystem Modules',
      profileTitle: 'Profile Settings',
      profileSubtitle: 'Update your personal information shared across BANGLAVERSE modules.',
      fullNameLabel: 'Full name',
      displayNameLabel: 'Display name',
      phoneLabel: 'Phone number',
      districtLabel: 'District',
      preferredLangLabel: 'Preferred language',
      bioLabel: 'Short bio',
      saveProfile: 'Save changes',
      saving: 'Saving...',
      profileSaved: 'Your profile has been updated.',
      notificationsTitle: 'Notifications',
      notificationsSubtitle: 'Latest updates from the platform and active modules.',
      notificationsEmpty: 'You have no notifications right now.',
      markAsRead: 'Mark as read',
      readStatus: 'Read',
      unreadStatus: 'Unread',
      loadingData: 'Loading account data...',
    },
  },
};
