import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, Clock, Flag, MapPin, Phone, Plus, Search, User, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { SERVICE_CATEGORY_LABELS } from '../../data/gramverseData';
import {
  fetchLocalServices,
  fetchSavedServices,
  submitLocalService,
  toggleSavedService,
} from '../../lib/ecosystemRepo';
import type { LocalServiceCategory, LocalServiceItem } from '../../types/ecosystem';
import { GramverseShell } from '../../components/GramverseShell';
import { DetailDrawer } from '../../components/DetailDrawer';
import { SampleDataNotice } from '../../components/SampleDataNotice';
import { ReportContentModal } from '../../components/ReportContentModal';

const CATEGORIES = Object.keys(SERVICE_CATEGORY_LABELS) as LocalServiceCategory[];

export function GramverseServicesPage() {
  const { language, pick } = useLanguage();
  const { user, isConfigured } = useAuth();
  const [searchParams] = useSearchParams();
  const bn = language === 'bn';

  const [services, setServices] = useState<LocalServiceItem[]>([]);
  const [source, setSource] = useState<'supabase' | 'sample'>('sample');
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') ?? '');
  const [selectedCategory, setSelectedCategory] = useState<LocalServiceCategory | 'all'>(
    (searchParams.get('category') as LocalServiceCategory | null) || 'all'
  );

  const [activeProfile, setActiveProfile] = useState<LocalServiceItem | null>(null);
  const [reportTarget, setReportTarget] = useState<LocalServiceItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add service form state
  const [newCategory, setNewCategory] = useState<LocalServiceCategory>('local_shop');
  const [newName, setNewName] = useState('');
  const [newProvider, setNewProvider] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [formErr, setFormErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    void Promise.all([fetchLocalServices(), fetchSavedServices(user?.id ?? null)]).then(
      ([srvRes, savedRes]) => {
        setServices(srvRes.data);
        setSource(srvRes.source);
        setSavedIds(
          new Set(
            savedRes.data
              .filter((s) => s.item_type === 'local_service')
              .map((s) => s.item_id)
          )
        );
        const highlightId = searchParams.get('highlight');
        if (highlightId) {
          const match = srvRes.data.find((s) => s.id === highlightId);
          if (match) setActiveProfile(match);
        }
        setLoading(false);
      }
    );
  }, [user?.id, searchParams]);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = locationFilter
      .trim()
      .replace(/\s+(Division|District|Upazila|Union|Village)$/i, '')
      .toLowerCase();

    return services.filter((srv) => {
      if (selectedCategory !== 'all' && srv.category !== selectedCategory) return false;
      if (loc) {
        const locText = `${srv.locationPath.bn} ${srv.locationPath.en} ${srv.address.bn} ${srv.address.en}`.toLowerCase();
        if (!locText.includes(loc)) return false;
      }
      if (q) {
        const hay = `${srv.name.bn} ${srv.name.en} ${srv.description.bn} ${srv.description.en} ${srv.providerName} ${srv.locationPath.bn} ${srv.locationPath.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [services, query, locationFilter, selectedCategory]);

  const handleToggleSave = async (srv: LocalServiceItem) => {
    const res = await toggleSavedService(user?.id ?? null, {
      item_type: 'local_service',
      item_id: srv.id,
      item_title_bn: srv.name.bn,
      item_title_en: srv.name.en,
      item_route: `/modules/gramverse/services?highlight=${srv.id}`,
    });
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (res.saved) next.add(srv.id);
      else next.delete(srv.id);
      return next;
    });
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr(null);
    setFormMsg(null);

    if (newName.trim().length < 3 || newPhone.trim().length < 6 || newAddress.trim().length < 3) {
      setFormErr(
        bn
          ? 'অনুগ্রহ করে সেবার নাম, যোগাযোগ নম্বর এবং ঠিকানা সঠিকভাবে লিখুন।'
          : 'Please provide a valid service name, contact number, and location.'
      );
      return;
    }

    if (!isConfigured || !user) {
      setFormMsg(
        bn
          ? 'প্রিভিউ মোড: নতুন স্থানীয় সেবা জমা দিতে Supabase কনফিগার করে লগইন করুন। অনুমোদনের পর এটি ডিরেক্টরিতে যুক্ত হবে।'
          : 'Preview mode: configure Supabase and sign in to submit new listings into the moderation approval queue.'
      );
      return;
    }

    setSubmitting(true);
    const res = await submitLocalService({
      userId: user.id,
      category: newCategory,
      nameBn: newName,
      nameEn: newName,
      descriptionBn: newDesc,
      descriptionEn: newDesc,
      providerName: newProvider,
      contactPhone: newPhone,
      addressBn: newAddress,
      addressEn: newAddress,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFormErr(res.error ?? 'Failed to submit listing.');
      return;
    }

    setFormMsg(
      bn
        ? 'আপনার স্থানীয় সেবাটি মডারেটর অনুমোদনের জন্য জমা হয়েছে।'
        : 'Your local service has been submitted for moderator approval.'
    );
    setNewName('');
    setNewProvider('');
    setNewPhone('');
    setNewAddress('');
    setNewDesc('');
  };

  return (
    <GramverseShell>
      <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-10 sm:px-6 lg:py-14">
        {/* Header & Submit CTA */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#006A4E]">
              {bn ? '৯টি স্থানীয় সেবা বিভাগ' : '9 Essential Local Categories'}
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {bn ? 'স্থানীয় সেবা ডিরেক্টরি' : 'Local Services Directory'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {bn
                ? 'দোকান, কৃষি সেবা, পরিবহন, মেকানিক, ইলেকট্রিশিয়ান, প্লাম্বার, ইন্টারনেট, পেশাজীবী ও কমিউনিটি সংগঠন খুঁজুন।'
                : 'Search local shops, agriculture services, transport, mechanics, electricians, plumbers, internet providers, professionals, and community organizations.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#006A4E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00503B] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{bn ? 'নতুন সেবা যোগ করুন' : 'Submit a Local Service'}</span>
          </button>
        </div>

        {source === 'sample' && (
          <SampleDataNotice
            title={bn ? 'নমুনা সেবা ডিরেক্টরি (Sample Records)' : 'Sample Service Directory'}
            body={
              bn
                ? 'নিচের প্রোফাইল ও ফোন নম্বরগুলো নমুনা ডেটা হিসেবে দেখানো হয়েছে। লাইভ Supabase সংযুক্ত হলে মডারেটর অনুমোদিত প্রকৃত সেবা তালিকা প্রদর্শিত হবে।'
                : 'Listings and phone numbers below are sample records for preview. Connect Supabase to load live moderator-approved local providers.'
            }
          />
        )}

        {/* Optional Submit Listing Form */}
        {showAddForm && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {bn ? 'নতুন স্থানীয় সেবার তথ্য জমা দিন' : 'Submit a new local service listing'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddService} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {bn ? 'সেবার ধরন' : 'Category'}
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as LocalServiceCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {pick(SERVICE_CATEGORY_LABELS[c])}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {bn ? 'সেবা বা প্রতিষ্ঠানের নাম' : 'Service / Shop Name'}
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {bn ? 'পরিচালনাকারীর নাম' : 'Provider Name'}
                </label>
                <input
                  type="text"
                  value={newProvider}
                  onChange={(e) => setNewProvider(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {bn ? 'যোগাযোগ নম্বর' : 'Contact Phone'}
                </label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  {bn ? 'গ্রাম / ইউনিয়ন / উপজেলা ঠিকানা' : 'Village / Union / Upazila Address'}
                </label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  {bn ? 'সংক্ষিপ্ত বিবরণ' : 'Short Description'}
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              {formErr && (
                <p role="alert" className="text-sm font-medium text-[#DC2626] sm:col-span-2">
                  {formErr}
                </p>
              )}
              {formMsg && (
                <p className="text-sm font-medium text-[#006A4E] sm:col-span-2">{formMsg}</p>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[42px] rounded-lg bg-[#061428] px-5 py-2 text-sm font-semibold text-white hover:bg-[#006A4E]"
                >
                  {submitting
                    ? bn
                      ? 'জমা হচ্ছে...'
                      : 'Submitting...'
                    : bn
                    ? 'অনুমোদনের জন্য জমা দিন'
                    : 'Submit for Moderation'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-7">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  bn
                    ? 'সেবা, দোকান বা ব্যক্তির নাম দিয়ে খুঁজুন...'
                    : 'Search by service name, trade, or provider...'
                }
                className="min-h-[42px] w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>

            <div className="relative md:col-span-5">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder={
                  bn ? 'জেলা, উপজেলা বা গ্রামের নাম...' : 'Filter by district, upazila, or village...'
                }
                className="min-h-[42px] w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:border-[#006A4E] focus:outline-none"
              />
            </div>
          </div>

          {/* 9 Category Filter Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#061428] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {bn ? 'সব বিভাগ (৯)' : 'All Categories (9)'}
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#006A4E] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {pick(SERVICE_CATEGORY_LABELS[cat])}
              </button>
            ))}
          </div>
        </div>

        {/* Service Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-sm text-slate-600">
              {bn
                ? 'আপনার ফিল্টারের সাথে মিলে এমন কোনো স্থানীয় সেবা পাওয়া যায়নি।'
                : 'No local services matched your current search or location filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLocationFilter('');
                setSelectedCategory('all');
              }}
              className="mt-4 min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              {bn ? 'ফিল্টার রিসেট করুন' : 'Reset filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((srv) => {
              const isSaved = savedIds.has(srv.id);
              return (
                <article
                  key={srv.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span className="font-semibold text-[#006A4E]">
                          {pick(SERVICE_CATEGORY_LABELS[srv.category])}
                        </span>
                        {srv.isSample && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{bn ? 'নমুনা' : 'Sample'}</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleSave(srv)}
                        aria-label={isSaved ? 'Remove bookmark' : 'Save service'}
                        className={`rounded-lg p-1.5 transition-colors ${
                          isSaved
                            ? 'bg-emerald-50 text-[#006A4E]'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <h2 className="font-display mt-2 text-lg font-bold text-slate-900">
                      {pick(srv.name)}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pick(srv.description)}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>{pick(srv.locationPath)}</span>
                      </p>
                      <p className="flex items-center gap-2 font-mono-num">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>{srv.contactPhone}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveProfile(srv)}
                      className="min-h-[38px] rounded-lg bg-[#061428] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#006A4E]"
                    >
                      {bn ? 'প্রোফাইল দেখুন' : 'View Profile'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportTarget(srv)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#F42A41]"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{bn ? 'রিপোর্ট' : 'Report'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Provider Profile Detail Drawer */}
      <DetailDrawer
        open={Boolean(activeProfile)}
        onClose={() => setActiveProfile(null)}
        kicker={
          activeProfile
            ? `${pick(SERVICE_CATEGORY_LABELS[activeProfile.category])}${
                activeProfile.isSample ? ` · ${bn ? 'নমুনা রেকর্ড' : 'Sample Record'}` : ''
              }`
            : undefined
        }
        title={activeProfile ? pick(activeProfile.name) : ''}
        subtitle={activeProfile ? pick(activeProfile.locationPath) : undefined}
        footer={
          activeProfile && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleToggleSave(activeProfile)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Bookmark
                  className={`h-4 w-4 ${savedIds.has(activeProfile.id) ? 'fill-current text-[#006A4E]' : ''}`}
                />
                <span>
                  {savedIds.has(activeProfile.id)
                    ? bn
                      ? 'সংরক্ষিত'
                      : 'Saved'
                    : bn
                    ? 'প্রিয় তালিকায় রাখুন'
                    : 'Save to Favorites'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = activeProfile;
                  setActiveProfile(null);
                  setReportTarget(target);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 text-xs font-semibold text-[#F42A41] hover:underline"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{bn ? 'ভুল তথ্য রিপোর্ট করুন' : 'Report Listing'}</span>
              </button>
            </div>
          )
        }
      >
        {activeProfile && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-slate-700">
              {pick(activeProfile.description)}
            </p>

            <dl className="divide-y divide-slate-100 border-y border-slate-200 text-sm">
              <div className="flex items-center gap-3 py-3">
                <User className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dt className="text-slate-500">{bn ? 'পরিচালনাকারী:' : 'Provider:'}</dt>
                <dd className="font-medium text-slate-900">{activeProfile.providerName}</dd>
              </div>
              <div className="flex items-center gap-3 py-3">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dt className="text-slate-500">{bn ? 'ফোন:' : 'Phone:'}</dt>
                <dd className="font-mono-num font-medium text-slate-900">
                  {activeProfile.contactPhone}
                </dd>
              </div>
              <div className="flex items-center gap-3 py-3">
                <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dt className="text-slate-500">{bn ? 'সময়সূচি:' : 'Hours:'}</dt>
                <dd className="text-slate-900">{pick(activeProfile.contactHours)}</dd>
              </div>
              <div className="flex items-start gap-3 py-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dt className="text-slate-500">{bn ? 'অবস্থান:' : 'Location:'}</dt>
                <dd className="text-slate-900">
                  {pick(activeProfile.address)} · {pick(activeProfile.locationPath)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </DetailDrawer>

      <ReportContentModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType="local_service"
        targetId={reportTarget?.id ?? ''}
        targetTitle={reportTarget ? pick(reportTarget.name) : ''}
      />
    </GramverseShell>
  );
}
