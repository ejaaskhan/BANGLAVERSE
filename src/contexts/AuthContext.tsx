import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase, supabaseConfigStatus } from '../lib/supabase';
import { formatAuthErrorMessage } from '../lib/supabaseConfigUtils';
import type {
  BanglaverseRole,
  Language,
  NotificationRecord,
  Profile,
} from '../types/database';
import type { ProfileLocationSelection } from '../types/location';

interface AuthActionResult {
  error: string | null;
  sessionActive?: boolean;
  requiresEmailVerification?: boolean;
}

export interface ProfileUpdatePayload {
  full_name: string;
  display_name: string;
  phone: string;
  district: string;
  preferred_language: Language;
  bio: string;
  location?: ProfileLocationSelection | null;
}

interface AuthContextValue {
  isConfigured: boolean;
  loading: boolean;
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  roles: BanglaverseRole[];
  notifications: NotificationRecord[];
  dataLoading: boolean;
  signIn: (email: string, password: string, language?: Language) => Promise<AuthActionResult>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    preferredLanguage: Language,
    location?: ProfileLocationSelection | null
  ) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  resetPassword: (email: string, language?: Language) => Promise<AuthActionResult>;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<AuthActionResult>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getNotConfiguredError(language: Language): string {
  const isBn = language === 'bn';
  switch (supabaseConfigStatus.configIssue) {
    case 'secret_key_blocked':
      return isBn
        ? 'নিরাপত্তার কারণে ফ্রন্টএন্ডে Supabase Secret/Service Role Key ব্লক করা হয়েছে। অনুগ্রহ করে শুধুমাত্র Publishable/Anon Key ব্যবহার করুন।'
        : 'A Supabase secret/service-role key was detected and blocked on the frontend. Please use only the Publishable/Anon key.';
    case 'dashboard_url':
      return isBn
        ? 'VITE_SUPABASE_URL-এ ড্যাশবোর্ড লিংক দেওয়া হয়েছে। অনুগ্রহ করে মূল প্রজেক্ট URL (https://PROJECT_REF.supabase.co) ব্যবহার করুন।'
        : 'VITE_SUPABASE_URL points to the Supabase Dashboard instead of your API origin. Please use https://PROJECT_REF.supabase.co.';
    case 'invalid_url':
      return isBn
        ? 'VITE_SUPABASE_URL-এর ফরম্যাট সঠিক নয়। সঠিক ফরম্যাট: https://PROJECT_REF.supabase.co'
        : 'VITE_SUPABASE_URL is invalid. Expected root format: https://PROJECT_REF.supabase.co.';
    default:
      return isBn
        ? 'Supabase এখনো কনফিগার করা হয়নি। নিবন্ধন ও লগইন চালু করতে VITE_SUPABASE_URL এবং VITE_SUPABASE_ANON_KEY (অথবা VITE_SUPABASE_PUBLISHABLE_KEY) সেট করুন।'
        : 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY) to enable authentication.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<BanglaverseRole[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  const loadUserRecords = useCallback(async (activeUser: User | null) => {
    if (!supabase || !activeUser) {
      setProfile(null);
      setRoles([]);
      setNotifications([]);
      return;
    }

    setDataLoading(true);
    try {
      const [profileRes, rolesRes, notifRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', activeUser.id).maybeSingle(),
        supabase.from('user_roles').select('role').eq('user_id', activeUser.id),
        supabase
          .from('notifications')
          .select('*')
          .eq('user_id', activeUser.id)
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (!profileRes.error && profileRes.data) {
        setProfile(profileRes.data as Profile);
      } else {
        setProfile(null);
      }

      if (!rolesRes.error && Array.isArray(rolesRes.data)) {
        setRoles(rolesRes.data.map((r) => r.role as BanglaverseRole));
      } else {
        setRoles([]);
      }

      if (!notifRes.error && Array.isArray(notifRes.data)) {
        setNotifications(notifRes.data as NotificationRecord[]);
      } else {
        setNotifications([]);
      }
    } catch {
      // Gracefully keep UI operational if tables haven't been migrated yet
      setProfile(null);
      setRoles([]);
      setNotifications([]);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session ?? null);
        setUser(data.session?.user ?? null);
        setLoading(false);
        void loadUserRecords(data.session?.user ?? null);
      })
      .catch(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      setLoading(false);
      void loadUserRecords(nextSession?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserRecords]);

  const signIn = useCallback(
    async (
      email: string,
      password: string,
      language: Language = 'bn'
    ): Promise<AuthActionResult> => {
      if (!supabase) return { error: getNotConfiguredError(language) };
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        return {
          error: error ? formatAuthErrorMessage(error, language, 'login') : null,
        };
      } catch (err) {
        return { error: formatAuthErrorMessage(err, language, 'login') };
      }
    },
    []
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      fullName: string,
      preferredLanguage: Language,
      location?: ProfileLocationSelection | null
    ): Promise<AuthActionResult> => {
      if (!supabase) return { error: getNotConfiguredError(preferredLanguage) };
      try {
        const hasLocation = Boolean(location && (location.division_id || location.district_id));
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              preferred_language: preferredLanguage,
              ...(hasLocation && location
                ? {
                    location_branch: location.location_branch,
                    division_id: location.division_id,
                    district_id: location.district_id,
                    upazila_id: location.upazila_id,
                    thana_id: location.thana_id,
                    local_government_id: location.local_government_id,
                    union_id: location.union_id,
                    municipality_id: location.municipality_id,
                    city_corporation_id: location.city_corporation_id,
                    ward_id: location.ward_id,
                    mouza_id: location.mouza_id,
                    village_id: location.village_id,
                    mahalla_id: location.mahalla_id,
                    locality_id: location.locality_id,
                    formatted_address_bn: location.formatted_address_bn,
                    formatted_address_en: location.formatted_address_en,
                  }
                : {}),
            },
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });

        if (error) {
          return { error: formatAuthErrorMessage(error, preferredLanguage, 'signup') };
        }

        // Supabase returns empty identities when email confirmation is enabled and email already exists
        if (
          data?.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          return {
            error: formatAuthErrorMessage('User already registered', preferredLanguage, 'signup'),
          };
        }

        const hasActiveSession = Boolean(data?.session);

        // If session starts immediately and user selected a location during signup, save it to profiles
        if (hasActiveSession && data?.user && hasLocation && location) {
          const districtSummary =
            location.formatted_address_en.split(',').slice(-2, -1)[0]?.trim() ||
            location.formatted_address_en ||
            '';
          const { error: locErr } = await supabase.from('profiles').upsert(
            {
              id: data.user.id,
              full_name: fullName.trim(),
              display_name: fullName.trim(),
              preferred_language: preferredLanguage,
              district: districtSummary,
              location_branch: location.location_branch,
              division_id: location.division_id,
              district_id: location.district_id,
              upazila_id: location.upazila_id,
              thana_id: location.thana_id,
              local_government_id: location.local_government_id,
              union_id: location.union_id,
              municipality_id: location.municipality_id,
              city_corporation_id: location.city_corporation_id,
              ward_id: location.ward_id,
              mouza_id: location.mouza_id,
              village_id: location.village_id,
              mahalla_id: location.mahalla_id,
              locality_id: location.locality_id,
              formatted_address_bn: location.formatted_address_bn,
              formatted_address_en: location.formatted_address_en,
            },
            { onConflict: 'id' }
          );
          if (locErr) {
            // Gracefully preserve core signup profile if Migration 6 columns aren't applied yet
            await supabase
              .from('profiles')
              .upsert(
                {
                  id: data.user.id,
                  full_name: fullName.trim(),
                  display_name: fullName.trim(),
                  preferred_language: preferredLanguage,
                  district: districtSummary,
                },
                { onConflict: 'id' }
              )
              .then(() => undefined, () => undefined);
          }
        }

        return {
          error: null,
          sessionActive: hasActiveSession,
          requiresEmailVerification: !hasActiveSession,
        };
      } catch (err) {
        return { error: formatAuthErrorMessage(err, preferredLanguage, 'signup') };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
    setRoles([]);
    setNotifications([]);
  }, []);

  const resetPassword = useCallback(
    async (email: string, language: Language = 'bn'): Promise<AuthActionResult> => {
      if (!supabase) return { error: getNotConfiguredError(language) };
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        return {
          error: error ? formatAuthErrorMessage(error, language, 'reset') : null,
        };
      } catch (err) {
        return { error: formatAuthErrorMessage(err, language, 'reset') };
      }
    },
    []
  );

  const updateProfile = useCallback(
    async (payload: ProfileUpdatePayload): Promise<AuthActionResult> => {
      if (!supabase || !user) return { error: getNotConfiguredError(payload.preferred_language) };

      const baseRow = {
        id: user.id,
        full_name: payload.full_name.trim(),
        display_name: payload.display_name.trim(),
        phone: payload.phone.trim(),
        district: payload.district.trim(),
        preferred_language: payload.preferred_language,
        bio: payload.bio.trim(),
      };

      const loc = payload.location;
      const fullRow = loc
        ? {
            ...baseRow,
            location_branch: loc.location_branch,
            division_id: loc.division_id,
            district_id: loc.district_id,
            upazila_id: loc.upazila_id,
            thana_id: loc.thana_id,
            local_government_id: loc.local_government_id,
            union_id: loc.union_id,
            municipality_id: loc.municipality_id,
            city_corporation_id: loc.city_corporation_id,
            ward_id: loc.ward_id,
            mouza_id: loc.mouza_id,
            village_id: loc.village_id,
            mahalla_id: loc.mahalla_id,
            locality_id: loc.locality_id,
            formatted_address_bn: loc.formatted_address_bn,
            formatted_address_en: loc.formatted_address_en,
          }
        : baseRow;

      let { data, error } = await supabase
        .from('profiles')
        .upsert(fullRow, { onConflict: 'id' })
        .select('*')
        .single();

      // If Migration 6 relational columns haven't been run in Supabase yet, gracefully fallback to core fields
      if (error && loc && /column .* does not exist|schema cache|42703/i.test(error.message || '')) {
        const retry = await supabase
          .from('profiles')
          .upsert(baseRow, { onConflict: 'id' })
          .select('*')
          .single();
        data = retry.data;
        error = retry.error;
        if (!error && data) {
          setProfile({ ...(data as Profile), ...loc });
          try {
            localStorage.setItem(`banglaverse_profile_loc_${user.id}`, JSON.stringify(loc));
          } catch {
            // ignore storage quota errors
          }
          return { error: null };
        }
      }

      if (error) {
        return { error: error.message };
      }
      if (data) {
        setProfile(data as Profile);
        if (loc) {
          try {
            localStorage.setItem(`banglaverse_profile_loc_${user.id}`, JSON.stringify(loc));
          } catch {
            // ignore storage quota errors
          }
        }
      }
      return { error: null };
    },
    [user]
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      if (!supabase || !user) return;
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (!error) {
        setNotifications((prev) =>
          prev.map((item) => (item.id === notificationId ? { ...item, is_read: true } : item))
        );
      }
    },
    [user]
  );

  const refreshUserData = useCallback(async () => {
    await loadUserRecords(user);
  }, [loadUserRecords, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured: isSupabaseConfigured,
      loading,
      user,
      session,
      profile,
      roles,
      notifications,
      dataLoading,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updateProfile,
      markNotificationRead,
      refreshUserData,
    }),
    [
      loading,
      user,
      session,
      profile,
      roles,
      notifications,
      dataLoading,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updateProfile,
      markNotificationRead,
      refreshUserData,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
