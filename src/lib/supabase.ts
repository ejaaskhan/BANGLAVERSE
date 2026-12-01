import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  normalizeSupabaseUrl,
  validateFrontendSupabaseKey,
  type SupabaseConfigIssue,
} from './supabaseConfigUtils';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
const rawPublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';

const chosenRawKey = rawPublishableKey.trim() ? rawPublishableKey : rawAnonKey;
const activeKeyEnvName: 'VITE_SUPABASE_PUBLISHABLE_KEY' | 'VITE_SUPABASE_ANON_KEY' | null =
  rawPublishableKey.trim()
    ? 'VITE_SUPABASE_PUBLISHABLE_KEY'
    : rawAnonKey.trim()
    ? 'VITE_SUPABASE_ANON_KEY'
    : null;

const urlCheck = normalizeSupabaseUrl(rawUrl);
const keyCheck = validateFrontendSupabaseKey(chosenRawKey);

function resolveConfigIssue(): SupabaseConfigIssue {
  if (keyCheck.isSecretKey) return 'secret_key_blocked';
  if (urlCheck.issue === 'dashboard_url') return 'dashboard_url';
  if (urlCheck.issue === 'invalid_url') return 'invalid_url';
  if (!urlCheck.valid || !keyCheck.valid) return 'missing';
  return null;
}

export const supabaseConfigIssue: SupabaseConfigIssue = resolveConfigIssue();
export const isSupabaseConfigured = urlCheck.valid && keyCheck.valid;
export const normalizedSupabaseUrl = urlCheck.normalizedUrl;

export const supabaseConfigStatus = {
  isConfigured: isSupabaseConfigured,
  configIssue: supabaseConfigIssue,
  normalizedPathWarning: urlCheck.valid && urlCheck.hadExtraPath,
  strippedPath: urlCheck.strippedPath,
  activeKeyEnvName,
  hasUrl: urlCheck.valid,
  hasPublishableKey: keyCheck.valid,
  secretKeyBlocked: keyCheck.isSecretKey,
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(urlCheck.normalizedUrl, keyCheck.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getSupabaseConfigChecklist() {
  return {
    hasUrl: urlCheck.valid,
    hasAnonKey: keyCheck.valid,
    isConfigured: isSupabaseConfigured,
    configIssue: supabaseConfigIssue,
    normalizedPathWarning: supabaseConfigStatus.normalizedPathWarning,
    strippedPath: urlCheck.strippedPath,
  };
}
