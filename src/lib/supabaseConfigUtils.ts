import type { Language } from '../types/database';

export type SupabaseConfigIssue =
  | 'missing'
  | 'invalid_url'
  | 'dashboard_url'
  | 'secret_key_blocked'
  | null;

export interface NormalizedSupabaseUrlResult {
  valid: boolean;
  normalizedUrl: string;
  hadExtraPath: boolean;
  strippedPath: string;
  issue: 'missing' | 'invalid_url' | 'dashboard_url' | null;
}

export interface FrontendSupabaseKeyResult {
  valid: boolean;
  key: string;
  isSecretKey: boolean;
  issue: 'missing' | 'secret_key_blocked' | null;
}

function stripOuterQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Validates and normalizes a Supabase Project URL to its clean root origin:
 *   https://PROJECT_REF.supabase.co
 *
 * Strips accidental API paths such as /rest/v1, /auth/v1, /storage/v1, query
 * strings, fragments, and trailing slashes that cause "Invalid path specified
 * in request URL" during auth.signUp(). Rejects Supabase Dashboard URLs.
 */
export function normalizeSupabaseUrl(rawValue: string | undefined): NormalizedSupabaseUrlResult {
  const cleaned = stripOuterQuotes(rawValue ?? '');
  if (!cleaned || cleaned.includes('YOUR_SUPABASE') || cleaned.includes('PROJECT_REF')) {
    return {
      valid: false,
      normalizedUrl: '',
      hadExtraPath: false,
      strippedPath: '',
      issue: 'missing',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      hadExtraPath: false,
      strippedPath: '',
      issue: 'invalid_url',
    };
  }

  const isLocalHost =
    parsed.hostname === 'localhost' ||
    parsed.hostname === '127.0.0.1' ||
    parsed.hostname === '::1';

  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocalHost)) {
    return {
      valid: false,
      normalizedUrl: '',
      hadExtraPath: false,
      strippedPath: '',
      issue: 'invalid_url',
    };
  }

  const hostLower = parsed.hostname.toLowerCase();
  if (
    hostLower === 'supabase.com' ||
    hostLower === 'app.supabase.com' ||
    (hostLower.endsWith('.supabase.com') && parsed.pathname.includes('/dashboard'))
  ) {
    return {
      valid: false,
      normalizedUrl: '',
      hadExtraPath: false,
      strippedPath: parsed.pathname,
      issue: 'dashboard_url',
    };
  }

  const rawPath = parsed.pathname || '';
  const hasNonRootPath = rawPath !== '' && rawPath !== '/';
  const hasQueryOrHash = Boolean(parsed.search || parsed.hash);
  const hadExtraPath = hasNonRootPath || hasQueryOrHash;
  const strippedPath = `${hasNonRootPath ? rawPath : ''}${parsed.search}${parsed.hash}`;

  // parsed.origin returns strictly "<protocol>//<host>" with no path, query, hash, or trailing slash
  return {
    valid: true,
    normalizedUrl: parsed.origin,
    hadExtraPath,
    strippedPath,
    issue: null,
  };
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decoded =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const json = JSON.parse(decoded);
    return json && typeof json === 'object' ? (json as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Validates that a frontend Supabase key is a publishable/anon key and never
 * a Supabase secret key (`sb_secret_*` or JWT with `role: "service_role"`).
 */
export function validateFrontendSupabaseKey(rawValue: string | undefined): FrontendSupabaseKeyResult {
  const cleaned = stripOuterQuotes(rawValue ?? '');
  if (!cleaned || cleaned.length < 20 || cleaned.includes('YOUR_SUPABASE')) {
    return {
      valid: false,
      key: '',
      isSecretKey: false,
      issue: 'missing',
    };
  }

  if (cleaned.startsWith('sb_secret_')) {
    return {
      valid: false,
      key: '',
      isSecretKey: true,
      issue: 'secret_key_blocked',
    };
  }

  const jwtPayload = decodeJwtPayload(cleaned);
  if (jwtPayload && jwtPayload.role === 'service_role') {
    return {
      valid: false,
      key: '',
      isSecretKey: true,
      issue: 'secret_key_blocked',
    };
  }

  return {
    valid: true,
    key: cleaned,
    isSecretKey: false,
    issue: null,
  };
}

/**
 * Translates Supabase Auth and network errors into clear, actionable Bengali
 * and English messages without exposing sensitive credentials or raw internals.
 */
export function formatAuthErrorMessage(
  rawError: unknown,
  language: Language,
  context: 'signup' | 'login' | 'reset' = 'signup',
): string {
  const isBn = language === 'bn';
  const msg =
    typeof rawError === 'string'
      ? rawError
      : rawError && typeof rawError === 'object' && 'message' in rawError
      ? String((rawError as { message?: unknown }).message ?? '')
      : '';
  const code =
    rawError && typeof rawError === 'object' && 'code' in rawError
      ? String((rawError as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  const lower = `${code} ${msg}`.toLowerCase();

  // 1. Invalid path / misconfigured Supabase URL
  if (
    lower.includes('invalid path specified in request url') ||
    lower.includes('invalid path') ||
    lower.includes('failed to construct') ||
    lower.includes('invalid url')
  ) {
    return isBn
      ? 'Supabase প্রজেক্ট URL-এর ফরম্যাট সঠিক নয়। অনুগ্রহ করে অতিরিক্ত পাথ (/rest/v1 বা /auth/v1) ছাড়া মূল URL (https://PROJECT_REF.supabase.co) ব্যবহার করুন।'
      : 'Supabase project URL is misconfigured. Please use the root project URL (https://PROJECT_REF.supabase.co) without extra paths like /rest/v1 or /auth/v1.';
  }

  // 2. Duplicate / already registered account
  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    lower.includes('user already registered') ||
    lower.includes('already been registered') ||
    lower.includes('already exists')
  ) {
    return isBn
      ? 'এই ইমেইল ঠিকানা দিয়ে ইতিমধ্যে একটি BANGLAVERSE অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে লগইন করুন অথবা পাসওয়ার্ড রিসেট করুন।'
      : 'An account with this email address already exists. Please sign in or reset your password.';
  }

  // 3. Invalid email address
  if (
    code === 'email_address_invalid' ||
    code === 'validation_failed' && lower.includes('email') ||
    lower.includes('unable to validate email') ||
    lower.includes('invalid email')
  ) {
    return isBn
      ? 'প্রদত্ত ইমেইল ঠিকানাটি সঠিক নয়। অনুগ্রহ করে একটি বৈধ ইমেইল ঠিকানা লিখুন।'
      : 'The email address format is invalid. Please enter a valid email address.';
  }

  // 4. Weak or short password
  if (
    code === 'weak_password' ||
    lower.includes('password should be at least') ||
    lower.includes('weak password')
  ) {
    return isBn
      ? 'পাসওয়ার্ডটি যথেষ্ট শক্তিশালী নয়। অনুগ্রহ করে কমপক্ষে ৮ অক্ষরের শক্তিশালী পাসওয়ার্ড (অক্ষর ও সংখ্যা মিশিয়ে) দিন।'
      : 'Password is too weak or short. Please use at least 8 characters with letters and numbers.';
  }

  // 5. Rate limit / too many requests
  if (
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('for security purposes, you can only request this after')
  ) {
    return isBn
      ? 'অনেকবার অনুরোধ পাঠানো হয়েছে। নিরাপত্তার কারণে অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করে পুনরায় চেষ্টা করুন।'
      : 'Too many requests were sent. For security, please wait a moment before trying again.';
  }

  // 6. Email signups disabled in Supabase project settings
  if (
    code === 'signup_disabled' ||
    code === 'email_provider_disabled' ||
    lower.includes('signups not allowed') ||
    lower.includes('email logins are disabled')
  ) {
    return isBn
      ? 'এই মুহূর্তে নতুন ইমেইল নিবন্ধন চালু নেই। অনুগ্রহ করে Supabase Authentication সেটিংসে Email Provider চালু আছে কি না যাচাই করুন।'
      : 'Email signups are currently disabled in Supabase. Please enable the Email provider in Supabase Authentication settings.';
  }

  // 7. Invalid credentials (login)
  if (
    code === 'invalid_credentials' ||
    lower.includes('invalid login credentials') ||
    lower.includes('invalid grant')
  ) {
    return isBn
      ? 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে তথ্য যাচাই করে পুনরায় চেষ্টা করুন।'
      : 'Incorrect email address or password. Please check your details and try again.';
  }

  // 8. Email not confirmed
  if (code === 'email_not_confirmed' || lower.includes('email not confirmed')) {
    return isBn
      ? 'আপনার ইমেইল ঠিকানা এখনো যাচাই করা হয়নি। অনুগ্রহ করে আপনার ইমেইল ইনবক্স (অথবা স্প্যাম ফোল্ডার) থেকে নিশ্চিতকরণ লিংকে ক্লিক করুন।'
      : 'Your email address is not confirmed yet. Please check your inbox or spam folder for the verification link.';
  }

  // 9. Invalid API key / unauthorized
  if (
    lower.includes('invalid api key') ||
    lower.includes('no api key found') ||
    lower.includes('api key')
  ) {
    return isBn
      ? 'Supabase Publishable/Anon Key সঠিক নয়। অনুগ্রহ করে ফ্রন্টএন্ড এনভায়রনমেন্ট সেটিংস যাচাই করুন।'
      : 'The Supabase Publishable/Anon key is invalid. Please verify your frontend environment configuration.';
  }

  // 10. Database trigger / migration error on signup
  if (lower.includes('database error saving new user') || lower.includes('database error')) {
    return isBn
      ? 'অ্যাকাউন্ট প্রোফাইল তৈরি করতে ডেটাবেজ ত্রুটি হয়েছে। অনুগ্রহ করে নিশ্চিত করুন Supabase SQL মাইগ্রেশনসমূহ সঠিকভাবে রান করা হয়েছে।'
      : 'A database error occurred while creating your profile. Please verify that the Supabase SQL migrations have been applied.';
  }

  // 11. Network / CORS / offline fetch error
  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('network request failed') ||
    lower.includes('cors')
  ) {
    return isBn
      ? 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আপনার ইন্টারনেট সংযোগ এবং Supabase Project URL যাচাই করুন।'
      : 'Unable to reach the authentication server. Please check your internet connection and Supabase Project URL.';
  }

  // 12. Context-specific clean fallback
  if (context === 'signup') {
    return isBn
      ? 'নিবন্ধন সম্পন্ন করা যায়নি। অনুগ্রহ করে আপনার তথ্য যাচাই করে একটু পর পুনরায় চেষ্টা করুন।'
      : 'Registration could not be completed. Please check your details and try again.';
  }
  if (context === 'reset') {
    return isBn
      ? 'পাসওয়ার্ড রিসেট লিংক পাঠানো যায়নি। অনুগ্রহ করে কিছুক্ষণ পর পুনরায় চেষ্টা করুন।'
      : 'Could not send the password reset link. Please try again shortly.';
  }
  return isBn
    ? 'লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।'
    : 'Sign in could not be completed. Please try again.';
}
