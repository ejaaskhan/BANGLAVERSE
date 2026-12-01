import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Globe2,
  HeartPulse,
  LayoutGrid,
  LogOut,
  Shield,
  User,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { MODULES } from '../data/modules';
import type { Language } from '../types/database';
import { SavedServicesPanel } from '../components/dashboard/SavedServicesPanel';
import { ExpatriateProfilePanel } from '../components/dashboard/ExpatriateProfilePanel';
import { ModerationConsolePanel } from '../components/dashboard/ModerationConsolePanel';
import { PatientHealthPanel } from '../components/dashboard/PatientHealthPanel';
import { UnifiedNotificationsPanel } from '../components/dashboard/UnifiedNotificationsPanel';
import { CascadingLocationSelector } from '../components/CascadingLocationSelector';
import { EMPTY_PROFILE_LOCATION, type ProfileLocationSelection } from '../types/location';
import { isSupabaseConfigured } from '../lib/supabase';

type DashboardTab =
  | 'overview'
  | 'profile'
  | 'health'
  | 'expatriate'
  | 'saved'
  | 'notifications'
  | 'moderation';

export function DashboardPage() {
  const {
    user,
    profile,
    roles,
    notifications,
    dataLoading,
    signOut,
    updateProfile,
    markNotificationRead,
  } = useAuth();
  const { language, setLanguage, t, pick } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const bn = language === 'bn';

  const activeTab: DashboardTab = location.pathname.includes('/profile')
    ? 'profile'
    : location.pathname.includes('/health')
    ? 'health'
    : location.pathname.includes('/expatriate')
    ? 'expatriate'
    : location.pathname.includes('/saved')
    ? 'saved'
    : location.pathname.includes('/notifications')
    ? 'notifications'
    : location.pathname.includes('/moderation')
    ? 'moderation'
    : 'overview';

  const [fullName, setFullName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [locationSelection, setLocationSelection] =
    useState<ProfileLocationSelection>(EMPTY_PROFILE_LOCATION);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? (user?.user_metadata?.full_name as string | undefined) ?? '');
    setDisplayName(profile?.display_name ?? '');
    setPhone(profile?.phone ?? '');
    setDistrict(profile?.district ?? '');
    setPreferredLanguage(profile?.preferred_language ?? language);
    setBio(profile?.bio ?? '');

    // Hydrate relational location from profile table first, then auth metadata, then local fallback
    const meta = (user?.user_metadata || {}) as Record<string, unknown>;
    let fallbackLoc: ProfileLocationSelection | null = null;
    if (user?.id) {
      try {
        const raw = localStorage.getItem(`banglaverse_profile_loc_${user.id}`);
        if (raw) fallbackLoc = JSON.parse(raw) as ProfileLocationSelection;
      } catch {
        fallbackLoc = null;
      }
    }

    const pickStr = (a?: string | null, b?: unknown, c?: string | null): string | null =>
      a || (typeof b === 'string' && b ? b : null) || c || null;

    const branchRaw =
      profile?.location_branch ||
      (meta.location_branch === 'rural' || meta.location_branch === 'urban'
        ? meta.location_branch
        : null) ||
      fallbackLoc?.location_branch ||
      null;

    setLocationSelection({
      location_branch: branchRaw,
      division_id: pickStr(profile?.division_id, meta.division_id, fallbackLoc?.division_id),
      district_id: pickStr(profile?.district_id, meta.district_id, fallbackLoc?.district_id),
      upazila_id: pickStr(profile?.upazila_id, meta.upazila_id, fallbackLoc?.upazila_id),
      thana_id: pickStr(profile?.thana_id, meta.thana_id, fallbackLoc?.thana_id),
      local_government_id: pickStr(
        profile?.local_government_id,
        meta.local_government_id,
        fallbackLoc?.local_government_id,
      ),
      union_id: pickStr(profile?.union_id, meta.union_id, fallbackLoc?.union_id),
      municipality_id: pickStr(
        profile?.municipality_id,
        meta.municipality_id,
        fallbackLoc?.municipality_id,
      ),
      city_corporation_id: pickStr(
        profile?.city_corporation_id,
        meta.city_corporation_id,
        fallbackLoc?.city_corporation_id,
      ),
      ward_id: pickStr(profile?.ward_id, meta.ward_id, fallbackLoc?.ward_id),
      mouza_id: pickStr(profile?.mouza_id, meta.mouza_id, fallbackLoc?.mouza_id),
      village_id: pickStr(profile?.village_id, meta.village_id, fallbackLoc?.village_id),
      mahalla_id: pickStr(profile?.mahalla_id, meta.mahalla_id, fallbackLoc?.mahalla_id),
      locality_id: pickStr(profile?.locality_id, meta.locality_id, fallbackLoc?.locality_id),
      formatted_address_bn:
        pickStr(
          profile?.formatted_address_bn,
          meta.formatted_address_bn,
          fallbackLoc?.formatted_address_bn,
        ) || '',
      formatted_address_en:
        pickStr(
          profile?.formatted_address_en,
          meta.formatted_address_en,
          fallbackLoc?.formatted_address_en,
        ) || '',
    });
  }, [profile, user, language]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);
    setSaving(true);

    const res = await updateProfile({
      full_name: fullName,
      display_name: displayName || fullName,
      phone,
      district,
      preferred_language: preferredLanguage,
      bio,
      location: locationSelection,
    });

    setSaving(false);

    if (res.error) {
      setSaveError(res.error);
      return;
    }

    setLanguage(preferredLanguage);
    setSaveMessage(t.dashboard.profileSaved);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const userNameDisplay =
    profile?.display_name ||
    profile?.full_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email ||
    '';

  const isModerator =
    roles.includes('admin') || roles.includes('moderator') || roles.includes('super_admin');
  const isAdminUser =
    !isSupabaseConfigured || roles.includes('admin') || roles.includes('super_admin');

  const navLinks: { key: DashboardTab; to: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'overview', to: '/dashboard', label: t.dashboard.navOverview, icon: LayoutGrid },
    { key: 'profile', to: '/dashboard/profile', label: t.dashboard.navProfile, icon: User },
    {
      key: 'health',
      to: '/dashboard/health',
      label: bn ? 'আমার স্বাস্থ্য (ডাক্তার খানা)' : 'My Health',
      icon: HeartPulse,
    },
    {
      key: 'expatriate',
      to: '/dashboard/expatriate',
      label: bn ? 'প্রবাসী প্রোফাইল' : 'Expatriate Profile',
      icon: Globe2,
    },
    {
      key: 'saved',
      to: '/dashboard/saved',
      label: bn ? 'সংরক্ষিত সেবা' : 'Saved Services',
      icon: Bookmark,
    },
    {
      key: 'notifications',
      to: '/dashboard/notifications',
      label: t.dashboard.navNotifications,
      icon: Bell,
    },
    {
      key: 'moderation',
      to: '/dashboard/moderation',
      label: isModerator
        ? bn
          ? 'মডারেশন কনসোল'
          : 'Moderation Console'
        : bn
        ? 'মডারেশন (অ্যাডমিন)'
        : 'Moderation (Admin)',
      icon: Shield,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-140px)] bg-slate-50">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-10">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="text-sm text-slate-500">
            <Link to="/" className="hover:text-slate-900">
              {t.dashboard.breadcrumbHome}
            </Link>
            <span className="mx-2" aria-hidden="true">
              /
            </span>
            <span className="font-semibold text-slate-900">{t.dashboard.title}</span>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{t.dashboard.signOut}</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Navigation (240px column on desktop) */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Dashboard sections"
              className="flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 lg:flex-col"
            >
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.key;
                return (
                  <Link
                    key={item.key}
                    to={item.to}
                    className={`flex min-h-[42px] items-center justify-between gap-2.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#061428] text-white'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.key === 'notifications' && unreadCount > 0 && (
                      <span className="font-mono-num text-xs opacity-85">{unreadCount}</span>
                    )}
                  </Link>
                );
              })}

              {isAdminUser && (
                <Link
                  to="/admin"
                  className="mt-1 flex min-h-[42px] items-center justify-between gap-2.5 rounded-lg border border-[#006A4E]/30 bg-[#006A4E]/5 px-3.5 py-2 text-sm font-semibold text-[#006A4E] transition-colors hover:bg-[#006A4E]/10 whitespace-nowrap shrink-0"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Shield className="h-4 w-4" aria-hidden="true" />
                    <span>{bn ? 'সেন্ট্রাল অ্যাডমিন (/admin)' : 'Central Admin (/admin)'}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </nav>
          </aside>

          {/* Main Workspace Viewport */}
          <div className="lg:col-span-9">
            {dataLoading && (
              <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-sm text-slate-500">{t.dashboard.loadingData}</p>
              </div>
            )}

            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h1 className="font-display text-2xl font-bold text-slate-900">
                    {t.dashboard.welcomePrefix} {userNameDisplay}
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">{user?.email}</p>

                  <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-500">{t.dashboard.roleLabel}</p>
                      <p className="font-display mt-1 text-sm font-semibold capitalize text-slate-900">
                        {roles.length > 0 ? roles.join(', ') : 'citizen'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">{t.dashboard.languageLabel}</p>
                      <p className="font-display mt-1 text-sm font-semibold text-slate-900">
                        {language === 'bn' ? 'বাংলা (Bengali)' : 'English'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">{t.dashboard.accountStatusLabel}</p>
                      <p className="font-display mt-1 text-sm font-semibold text-[#006A4E]">
                        {t.dashboard.connectedStatus}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Ecosystem Module Links */}
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {t.dashboard.quickModulesTitle}
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {MODULES.map((mod) => (
                      <Link
                        key={mod.slug}
                        to={`/modules/${mod.slug}`}
                        className="group flex items-center justify-between rounded-xl border border-slate-200 p-4 transition-colors hover:border-[#006A4E]"
                      >
                        <div>
                          <p className="font-display text-sm font-bold text-slate-900">
                            {pick(mod.name)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">{pick(mod.subtitle)}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#006A4E]" />
                      </Link>
                    ))}
                  </div>
                </div>

                {/* PORASHONA 360 Role Portal Quick Links */}
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {bn ? 'পড়াশোনা ৩৬০ — শিক্ষা পোর্টালসমূহ' : 'PORASHONA 360 — Education Portals'}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {bn
                          ? 'শিক্ষার্থী, এআই টিউটর, শিক্ষক, অভিভাবক ও অ্যাডমিন সিএমএস কর্মক্ষেত্রে সরাসরি প্রবেশ করুন।'
                          : 'Jump directly into Student Hub, AI Tutor, Teacher, Parent, and Education Admin workspaces.'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      {
                        to: '/modules/porashona-360/student',
                        label: bn ? 'শিক্ষার্থী হাব' : 'Student Hub',
                        sub: bn ? 'প্রোফাইল ও অগ্রগতি' : 'Profile & progress',
                      },
                      {
                        to: '/modules/porashona-360/ai-tutor',
                        label: bn ? 'এআই টিউটর' : 'AI Learning Assistant',
                        sub: bn ? 'বাংলা ও ইংরেজি সহায়ক' : 'Bilingual BN/EN tutor',
                      },
                      {
                        to: '/modules/porashona-360/assessments',
                        label: bn ? 'কুইজ ও মডেল টেস্ট' : 'Quizzes & Mock Exams',
                        sub: bn ? 'সুরক্ষিত স্বয়ংক্রিয় মূল্যায়ন' : 'Protected auto-grading',
                      },
                      {
                        to: '/modules/porashona-360/teacher',
                        label: bn ? 'শিক্ষক পোর্টাল' : 'Teacher Portal',
                        sub: bn ? 'নোট ও কুইজ তৈরি' : 'Materials & quiz builder',
                      },
                      {
                        to: '/modules/porashona-360/parent',
                        label: bn ? 'অভিভাবক পোর্টাল' : 'Parent Portal',
                        sub: bn ? 'সংযুক্ত শিক্ষার্থীর ফল' : 'Linked student progress',
                      },
                      {
                        to: '/modules/porashona-360/admin',
                        label: bn ? 'অ্যাডমিন সিএমএস' : 'Education Admin CMS',
                        sub: bn ? 'পাঠ্যসূচি ব্যবস্থাপনা' : 'Catalog & user management',
                      },
                    ].map((portal) => (
                      <Link
                        key={portal.to}
                        to={portal.to}
                        className="group flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-3 transition-colors hover:border-[#006A4E]"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-[#006A4E]">
                            {portal.label}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{portal.sub}</p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#006A4E]" />
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Digital Doctor Khana Healthcare Portal Quick Links */}
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {bn
                          ? 'ডিজিটাল ডাক্তার খানা — স্বাস্থ্যসেবা পোর্টালসমূহ'
                          : 'Digital Doctor Khana — Healthcare Portals'}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {bn
                          ? 'ব্যক্তিগত রোগীর স্বাস্থ্য প্রোফাইল, অ্যাপয়েন্টমেন্ট অনুরোধ, জরুরি সহায়তা (৯৯৯ / ১৬২৬৩) এবং অ্যাডমিন যাচাইকরণ।'
                          : 'Access your private Patient Hub, appointment requests, verified emergency info (999 / 16263), and Healthcare Admin console.'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      {
                        to: '/dashboard/health',
                        label: bn ? 'আমার স্বাস্থ্য হাব' : 'My Health Hub',
                        sub: bn ? 'ব্যক্তিগত প্রোফাইল ও সংরক্ষিত ডাক্তার' : 'Private profile & saved doctors',
                      },
                      {
                        to: '/modules/digital-doctor-khana/doctors',
                        label: bn ? 'ডাক্তার ডিরেক্টরি' : 'Doctor Directory',
                        sub: bn ? '৮ বিভাগে চিকিৎসক অনুসন্ধান' : 'Search across all 8 divisions',
                      },
                      {
                        to: '/modules/digital-doctor-khana/facilities',
                        label: bn ? 'হাসপাতাল ও ক্লিনিক' : 'Hospitals & Facilities',
                        sub: bn ? 'হাসপাতাল, ডায়াগনস্টিক, ব্লাড ব্যাংক' : 'Hospitals, labs, blood banks',
                      },
                      {
                        to: '/modules/digital-doctor-khana/appointments',
                        label: bn ? 'অ্যাপয়েন্টমেন্ট অনুরোধ' : 'Appointment Requests',
                        sub: bn ? 'অবস্থা ট্র্যাক ও বাতিল করুন' : 'Request & track status',
                      },
                      {
                        to: '/modules/digital-doctor-khana/emergency',
                        label: bn ? 'জরুরি সহায়তা (৯৯৯)' : 'Emergency Info (999)',
                        sub: bn ? 'যাচাইকৃত জাতীয় জরুরি নম্বর' : 'Verified 999 & 16263 helplines',
                      },
                      {
                        to: '/modules/digital-doctor-khana/admin',
                        label: bn ? 'হেলথকেয়ার অ্যাডমিন' : 'Healthcare Admin',
                        sub: bn ? 'সনদ যাচাই ও মডারেশন' : 'Verification & moderation',
                      },
                    ].map((portal) => (
                      <Link
                        key={portal.to}
                        to={portal.to}
                        className="group flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-3 transition-colors hover:border-[#006A4E]"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-[#006A4E]">
                            {portal.label}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{portal.sub}</p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#006A4E]" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <h1 className="font-display text-xl font-bold text-slate-900">
                  {t.dashboard.profileTitle}
                </h1>
                <p className="mt-1 text-sm text-slate-600">{t.dashboard.profileSubtitle}</p>

                <form onSubmit={handleSaveProfile} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prof-full" className="block text-sm font-medium text-slate-800">
                        {t.dashboard.fullNameLabel}
                      </label>
                      <input
                        id="prof-full"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prof-display"
                        className="block text-sm font-medium text-slate-800"
                      >
                        {t.dashboard.displayNameLabel}
                      </label>
                      <input
                        id="prof-display"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                      />
                    </div>

                    <div>
                      <label htmlFor="prof-phone" className="block text-sm font-medium text-slate-800">
                        {t.dashboard.phoneLabel}
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prof-district"
                        className="block text-sm font-medium text-slate-800"
                      >
                        {t.dashboard.districtLabel}
                      </label>
                      <input
                        id="prof-district"
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder={bn ? 'নিচের নির্বাচক থেকে স্বয়ংক্রিয়ভাবে পূরণ হবে' : 'Auto-synced from location selector below'}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                      />
                    </div>
                  </div>

                  {/* Relational Bangladesh National Location Editor */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                    <CascadingLocationSelector
                      value={locationSelection}
                      onChange={(next, meta) => {
                        setLocationSelection(next);
                        if (meta?.districtNameEn) {
                          setDistrict(bn ? meta.districtNameBn : meta.districtNameEn);
                        }
                      }}
                    />
                  </div>

                  <div>
                    <label htmlFor="prof-lang" className="block text-sm font-medium text-slate-800">
                      {t.dashboard.preferredLangLabel}
                    </label>
                    <select
                      id="prof-lang"
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15 sm:max-w-xs"
                    >
                      <option value="bn">বাংলা (Bengali)</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="prof-bio" className="block text-sm font-medium text-slate-800">
                      {t.dashboard.bioLabel}
                    </label>
                    <textarea
                      id="prof-bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#006A4E] focus:outline-none focus:ring-2 focus:ring-[#006A4E]/15"
                    />
                  </div>

                  {saveMessage && (
                    <p className="text-sm font-medium text-[#006A4E]">{saveMessage}</p>
                  )}
                  {saveError && (
                    <p role="alert" className="text-sm font-medium text-[#DC2626]">
                      {saveError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[44px] rounded-lg bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00503B] disabled:opacity-60"
                  >
                    {saving ? t.dashboard.saving : t.dashboard.saveProfile}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'notifications' && <UnifiedNotificationsPanel />}

            {activeTab === 'health' && <PatientHealthPanel />}
            {activeTab === 'expatriate' && <ExpatriateProfilePanel />}
            {activeTab === 'saved' && <SavedServicesPanel />}
            {activeTab === 'moderation' && <ModerationConsolePanel />}
          </div>
        </div>
      </div>
    </div>
  );
}
