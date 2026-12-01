import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { TOP_8_COUNTRIES } from '../../data/probashiData';
import { fetchExpatriateProfile, saveExpatriateProfile } from '../../lib/ecosystemRepo';
import { SampleDataNotice } from '../SampleDataNotice';

export function ExpatriateProfilePanel() {
  const { user } = useAuth();
  const { language, pick } = useLanguage();
  const bn = language === 'bn';

  const [countryCode, setCountryCode] = useState('uae');
  const [city, setCity] = useState('');
  const [occupation, setOccupation] = useState('');
  const [homeDistrict, setHomeDistrict] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [familyCount, setFamilyCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void fetchExpatriateProfile(user.id).then((res) => {
      if (res.data) {
        setCountryCode(res.data.residence_country_code || 'uae');
        setCity(res.data.residence_city || '');
        setOccupation(res.data.occupation || '');
        setHomeDistrict(res.data.home_district || '');
        setEmergencyName(res.data.emergency_contact_name || '');
        setEmergencyPhone(res.data.emergency_contact_phone || '');
        setFamilyCount(res.data.family_member_count || 0);
      }
    });
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSavedMsg(null);
    setError(null);

    const res = await saveExpatriateProfile({
      user_id: user.id,
      residence_country_code: countryCode,
      residence_city: city,
      occupation,
      home_district: homeDistrict,
      emergency_contact_name: emergencyName,
      emergency_contact_phone: emergencyPhone,
      family_member_count: familyCount,
    });

    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSavedMsg(
      bn
        ? 'আপনার গোপনীয় প্রবাসী প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে।'
        : 'Your private expatriate profile has been saved.'
    );
  };

  return (
    <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900">
          {bn ? 'প্রবাসী প্রোফাইল (গোপনীয়)' : 'Expatriate Profile (Private)'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {bn
            ? 'Probashi Connect এবং পরিবার সহায়তা সেবার জন্য আপনার প্রবাস ও জরুরি তথ্য সংরক্ষণ করুন।'
            : 'Store your residence country, home district, and private emergency contact for Probashi Connect.'}
        </p>
      </div>

      <SampleDataNotice
        tone="privacy"
        title={bn ? 'ব্যক্তিগত গোপনীয়তা সুরক্ষিত' : 'Owner-Only Private Record'}
        body={
          bn
            ? 'এই তথ্যগুলো কখনো পাবলিক প্রোফাইলে প্রদর্শিত হয় না—কেবল আপনি নিজের অ্যাকাউন্ট থেকে দেখতে ও হালনাগাদ করতে পারেন।'
            : 'These details are never publicly visible and are strictly isolated to your authenticated user account via RLS.'
        }
      />

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-800">
              {bn ? 'অবস্থানরত দেশ' : 'Country of Residence'}
            </label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            >
              {TOP_8_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {pick(c.name)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              {bn ? 'শহর' : 'City'}
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              {bn ? 'পেশা' : 'Occupation'}
            </label>
            <input
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              {bn ? 'বাংলাদেশে নিজ জেলা' : 'Home District in Bangladesh'}
            </label>
            <input
              type="text"
              value={homeDistrict}
              onChange={(e) => setHomeDistrict(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              {bn ? 'জরুরি যোগাযোগের ব্যক্তির নাম' : 'Emergency Contact Name'}
            </label>
            <input
              type="text"
              value={emergencyName}
              onChange={(e) => setEmergencyName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              {bn ? 'জরুরি যোগাযোগ নম্বর' : 'Emergency Contact Phone'}
            </label>
            <input
              type="tel"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800">
              {bn ? 'দেশে পরিবারের সদস্য সংখ্যা' : 'Family Members in Bangladesh'}
            </label>
            <input
              type="number"
              min={0}
              max={30}
              value={familyCount}
              onChange={(e) => setFamilyCount(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {savedMsg && <p className="text-sm font-medium text-[#006A4E]">{savedMsg}</p>}
        {error && (
          <p role="alert" className="text-sm font-medium text-[#DC2626]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] rounded-lg bg-[#006A4E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#00503B] disabled:opacity-60"
        >
          {saving
            ? bn
              ? 'সংরক্ষণ হচ্ছে...'
              : 'Saving...'
            : bn
            ? 'প্রবাসী প্রোফাইল সংরক্ষণ করুন'
            : 'Save Expatriate Profile'}
        </button>
      </form>
    </div>
  );
}
