import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  getPublicQuizSummaries,
  getSanitizedQuizById,
  gradeServerQuiz,
} from './server/porashonaQuizBank.ts';
import {
  normalizeSupabaseUrl,
  validateFrontendSupabaseKey,
} from './src/lib/supabaseConfigUtils.ts';
import {
  ALL_LOCATION_LEVELS,
  adminCreateLocation,
  adminUpdateLocation,
  buildImportTemplateCsv,
  commitLocationImport,
  listLocationImportLogs,
  getLocationChildren,
  getLocationStats, refreshSupabaseOverlay,
  getUrbanBodiesForDistrict,
  resolveLocationById,
  resolveSelectionSummary,
  rollbackLocationImportBatch,
  runIntegrityDiagnostics,
  searchLocations,
  validateLocationImport,
} from './server/locationService.ts';
import type { BangladeshLocationLevel, LocationBranch } from './src/types/location.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const AI_MODEL = 'gemini-2.5-flash';
const AI_RATE_LIMIT_PER_MIN = 15;
const ADMIN_RATE_LIMIT_PER_MIN = 60;

// -----------------------------------------------------------------------------
// ENVIRONMENT & CLIENT HELPERS (SECRETS STAY STRICTLY SERVER-SIDE)
// -----------------------------------------------------------------------------
function getConfiguredApiKey(): string {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return '';
  return key;
}

function getSupabaseServerUrl(): string {
  const raw = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const check = normalizeSupabaseUrl(raw);
  return check.valid ? check.normalizedUrl : '';
}

function getSupabaseServiceRoleKey(): string {
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!key || key === 'MY_SUPABASE_SERVICE_ROLE_KEY') return '';
  return key;
}

function createSupabaseAdminClient(): SupabaseClient | null {
  const url = getSupabaseServerUrl();
  const serviceKey = getSupabaseServiceRoleKey();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// -----------------------------------------------------------------------------
// IN-MEMORY SLIDING-WINDOW RATE LIMITER
// -----------------------------------------------------------------------------
function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  bucketName: string;
}) {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : '') ||
      req.socket.remoteAddress ||
      'unknown';

    const key = `${options.bucketName}:${ip}`;
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const recent = (hits.get(key) || []).filter((ts) => ts > cutoff);

    if (recent.length >= options.maxRequests) {
      const oldest = recent[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.status(429).json({
        code: 'RATE_LIMITED',
        retryAfterSeconds: retryAfterSec,
        error: `Too many requests. Please wait ${retryAfterSec} seconds before trying again.`,
      });
      return;
    }

    recent.push(now);
    hits.set(key, recent);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, options.maxRequests - recent.length)));

    // Periodic lightweight cleanup to keep memory bounded
    if (hits.size > 500) {
      for (const [k, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => ts <= cutoff)) hits.delete(k);
      }
    }

    next();
  };
}

// -----------------------------------------------------------------------------
// SERVER-SIDE ADMIN RBAC MIDDLEWARE (NEVER TRUSTS CLIENT-CLAIMED ROLES)
// -----------------------------------------------------------------------------
interface AuthenticatedAdminContext {
  userId: string;
  email: string;
  roles: string[];
  isSuperAdmin: boolean;
  supabaseAdmin: SupabaseClient;
}

interface AdminRequest extends Request {
  adminContext?: AuthenticatedAdminContext;
}

const VALID_ROLES = new Set([
  'citizen',
  'contributor',
  'student',
  'teacher',
  'parent',
  'healthcare_provider',
  'local_service_provider',
  'moderator',
  'admin',
  'super_admin',
]);

const VALID_MODULE_KEYS = new Set([
  'platform',
  'gramverse',
  'probashi-connect',
  'porashona-360',
  'digital-doctor-khana',
]);

async function requireAdminAuth(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    res.status(503).json({
      code: 'ADMIN_BACKEND_NOT_CONFIGURED',
      error:
        'Live server-side admin endpoints require SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server environment variables.',
    });
    return;
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({
      code: 'AUTH_REQUIRED',
      error: 'Authentication bearer token is required for administrative actions.',
    });
    return;
  }

  try {
    const { data: userData, error: authErr } = await supabaseAdmin.auth.getUser(token);
    if (authErr || !userData?.user) {
      res.status(401).json({
        code: 'INVALID_SESSION',
        error: 'Invalid or expired authentication session.',
      });
      return;
    }

    const userId = userData.user.id;
    const { data: roleRows, error: roleErr } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);

    if (roleErr) {
      res.status(500).json({
        code: 'ROLE_LOOKUP_FAILED',
        error: 'Could not verify administrator permissions.',
      });
      return;
    }

    const roles = (roleRows || []).map((r) => String(r.role));
    const isSuperAdmin = roles.includes('super_admin');
    const isAdmin = isSuperAdmin || roles.includes('admin');

    if (!isAdmin) {
      res.status(403).json({
        code: 'FORBIDDEN_ADMIN_ONLY',
        error: 'Administrator or Super Administrator privileges are required.',
      });
      return;
    }

    req.adminContext = {
      userId,
      email: userData.user.email || '',
      roles,
      isSuperAdmin,
      supabaseAdmin,
    };
    next();
  } catch {
    res.status(500).json({
      code: 'ADMIN_AUTH_ERROR',
      error: 'Unexpected error while verifying administrator session.',
    });
  }
}

async function writeAuditLog(
  ctx: AuthenticatedAdminContext,
  entry: {
    action: string;
    targetType: string;
    targetId: string;
    targetLabel: string;
    moduleKey?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<void> {
  await ctx.supabaseAdmin.from('admin_audit_logs').insert({
    actor_user_id: ctx.userId,
    actor_email: ctx.email,
    action: entry.action.slice(0, 120),
    target_type: entry.targetType.slice(0, 80),
    target_id: entry.targetId.slice(0, 120),
    target_label: entry.targetLabel.slice(0, 200),
    module_key: VALID_MODULE_KEYS.has(entry.moduleKey || 'platform')
      ? entry.moduleKey || 'platform'
      : 'platform',
    metadata: entry.metadata || {},
  });
}

// -----------------------------------------------------------------------------
// PORASHONA 360 AI PROMPT BUILDER
// -----------------------------------------------------------------------------
const VALID_MODES = new Set([
  'explain',
  'qa',
  'step_by_step',
  'bilingual',
  'generate_practice',
  'summarize',
  'exam_prep',
]);

function buildSystemInstruction(params: {
  mode: string;
  language: 'bn' | 'en';
  classLabel: string;
  subjectLabel: string;
  chapterLabel: string;
}): string {
  const langGuide =
    params.mode === 'bilingual'
      ? 'Respond clearly in BOTH Bengali (বাংলা) and English side by side with clear headings for each language.'
      : params.language === 'bn'
      ? 'Respond primarily in clear, student-friendly Bengali (বাংলা), using standard school terminology (with English technical terms in parentheses when helpful).'
      : 'Respond primarily in clear, student-friendly English, with helpful Bengali (বাংলা) key terms when appropriate for Bangladeshi school students.';

  const modeDirections: Record<string, string> = {
    explain:
      'Break down the topic simply for a school student in Bangladesh (Class 1–10 / SSC) using everyday relatable examples, short paragraphs, and key takeaways.',
    qa: 'Directly answer the student question accurately, encouragingly, and concisely. Verify calculations before answering.',
    step_by_step:
      'Present a numbered Step 1, Step 2, Step 3 solution clearly showing each intermediate calculation or logical rule so the student understands how to solve similar problems independently.',
    bilingual:
      'Explain the concept cleanly in both Bengali and English so the student masters both Bangla-medium and English-version vocabulary.',
    generate_practice:
      'Generate 3 original multiple-choice practice questions appropriate to the requested class, subject, and chapter.',
    summarize:
      'Summarize the study material or chapter into clean bullet points: Core Concept, Key Terms/Formulas, Common Mistakes to Avoid, and Quick Revision Tips.',
    exam_prep:
      'Create a structured exam preparation plan covering likely question patterns, quick revision checklist, time-management tips, and 3 short practice prompts.',
  };

  return [
    'You are PORASHONA 360 AI Learning Assistant, an educational tutor inside the BANGLAVERSE platform for students in Bangladesh (covering Primary Class 1–5, Junior School Class 6–8, and Secondary SSC Class 9–10).',
    'Never claim official NCTB or Ministry of Education endorsement; describe guidance as helpful study support.',
    'Never provide medical diagnoses or prescriptions; remind users to consult qualified doctors for medical questions.',
    `Context — Class: ${params.classLabel || 'School (Class 1–10 / SSC)'}, Subject: ${params.subjectLabel || 'General Studies'}, Chapter/Topic: ${params.chapterLabel || 'General'}.`,
    langGuide,
    modeDirections[params.mode] || modeDirections.qa,
    'Keep formatting clean plain text / light markdown (headings, bullet lists, numbered steps). Never output unsafe HTML or scripts.',
  ].join('\n');
}

export const app = express(); async function startServer() {
  // app is exported above so Vercel can run it as a serverless function
  app.disable('x-powered-by');
  // Allow larger payloads strictly on authenticated admin location import endpoints (CSV/Excel/JSON)
  app.use('/api/admin/locations/import', express.json({ limit: '5mb' }));
  app.use(express.json({ limit: '512kb' }));

  // Baseline security headers (omitting X-Frame-Options so iframe preview remains functional)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  const aiRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: AI_RATE_LIMIT_PER_MIN,
    bucketName: 'porashona-ai',
  });

  const adminRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: ADMIN_RATE_LIMIT_PER_MIN,
    bucketName: 'central-admin',
  });

  const locationReadRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 240,
    bucketName: 'bangladesh-locations',
  });

  const quizSubmitRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 60,
    bucketName: 'porashona-quiz-submit',
  });

  const statusRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 120,
    bucketName: 'system-status',
  });

  // JSON error handler: malformed JSON and any other request error must
  // return JSON, never Express's default HTML error page.
  const jsonErrorHandler = (
    err: any,
    _req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    if (!err) {
      next();
      return;
    }
    const status = err.status ?? err.statusCode;
    if (
      err.type === 'entity.parse.failed' ||
      err instanceof SyntaxError ||
      status === 400
    ) {
      res.status(400).json({ error: 'Invalid request body.' });
      return;
    }
    if (typeof status === 'number' && status >= 400 && status < 500) {
      res.status(status).json({ error: 'Invalid request body.' });
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  };
  app.use(jsonErrorHandler);

  // ---------------------------------------------------------------------------
  // SYSTEM RUNTIME STATUS (NON-SECRET HONEST CONFIGURATION REPORT)
  // ---------------------------------------------------------------------------
  app.get('/api/system/status', statusRateLimit, (_req, res) => {
      const geminiConfigured = Boolean(getConfiguredApiKey());
      const clientUrlCheck = normalizeSupabaseUrl(
        process.env.VITE_SUPABASE_URL ||
          process.env.SUPABASE_URL ||
          process.env.NEXT_PUBLIC_SUPABASE_URL,
      );
      const clientKeyCheck = validateFrontendSupabaseKey(
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
          process.env.VITE_SUPABASE_ANON_KEY ||
          process.env.SUPABASE_ANON_KEY ||
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      );
      const supabaseClientConfigured = clientUrlCheck.valid && clientKeyCheck.valid;
    const supabaseAdminConfigured = Boolean(getSupabaseServerUrl() && getSupabaseServiceRoleKey());
    const emailConfigured = Boolean((process.env.RESEND_API_KEY || '').trim());
    const pushConfigured = Boolean(
      (process.env.VAPID_PUBLIC_KEY || '').trim() && (process.env.VAPID_PRIVATE_KEY || '').trim(),
    );

    res.json({
      serverHealthy: true,
      timestamp: new Date().toISOString(),
      geminiAiConfigured: geminiConfigured,
      geminiModel: geminiConfigured ? AI_MODEL : null,
      supabaseClientConfigured,
      supabaseUrlNormalizedWarning: clientUrlCheck.valid && clientUrlCheck.hadExtraPath,
      supabaseUrlIssue: clientUrlCheck.issue,
      supabaseFrontendSecretBlocked: clientKeyCheck.isSecretKey,
      supabaseAdminConfigured,
      emailProviderConfigured: emailConfigured,
      pushProviderConfigured: pushConfigured,
      aiRateLimitPerMinute: AI_RATE_LIMIT_PER_MIN,
    });
  });

  // ---------------------------------------------------------------------------
  // CENTRAL ADMIN API ROUTES (SERVER-SIDE RBAC + AUDIT LOGGED)
  // ---------------------------------------------------------------------------
  app.get('/api/admin/overview', adminRateLimit, requireAdminAuth, async (req: AdminRequest, res) => {
    const ctx = req.adminContext!;
    try {
      const [
        profilesCount,
        pendingServices,
        pendingPosts,
        openReports,
        pendingAppointments,
        unverifiedDoctors,
        recentAudit,
      ] = await Promise.all([
        ctx.supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
        ctx.supabaseAdmin
          .from('local_services')
          .select('id', { count: 'exact', head: true })
          .eq('moderation_status', 'pending'),
        ctx.supabaseAdmin
          .from('community_posts')
          .select('id', { count: 'exact', head: true })
          .eq('moderation_status', 'pending'),
        ctx.supabaseAdmin
          .from('content_reports')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'open'),
        ctx.supabaseAdmin
          .from('appointments')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending_confirmation'),
        ctx.supabaseAdmin
          .from('doctors')
          .select('id', { count: 'exact', head: true })
          .neq('verification_status', 'verified'),
        ctx.supabaseAdmin
          .from('admin_audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      res.json({
        actor: {
          userId: ctx.userId,
          email: ctx.email,
          roles: ctx.roles,
          isSuperAdmin: ctx.isSuperAdmin,
        },
        metrics: {
          totalUsers: profilesCount.count ?? 0,
          pendingApprovals:
            (pendingServices.count ?? 0) +
            (pendingPosts.count ?? 0) +
            (pendingAppointments.count ?? 0) +
            (unverifiedDoctors.count ?? 0),
          reportedContent: openReports.count ?? 0,
          pendingAppointments: pendingAppointments.count ?? 0,
          unverifiedDoctors: unverifiedDoctors.count ?? 0,
        },
        auditLogs: recentAudit.data ?? [],
      });
    } catch {
      res.status(500).json({ error: 'Failed to load admin overview metrics.' });
    }
  });

  app.get('/api/admin/users', adminRateLimit, requireAdminAuth, async (req: AdminRequest, res) => {
    const ctx = req.adminContext!;
    try {
      // Paginate past the 1000-row PostgREST cap for both tables.
      const profiles: any[] = [];
      const roleRows: any[] = [];
      await Promise.all([
        (async () => {
          for (let from = 0; ; from += 1000) {
            const { data, error } = await ctx.supabaseAdmin
              .from('profiles')
              .select('id, full_name, display_name, district, preferred_language, created_at')
              .order('created_at', { ascending: false })
              .order('id', { ascending: true })
              .range(from, from + 999);
            if (error) throw error;
            profiles.push(...(data || []));
            if (!data || data.length < 1000) break;
          }
        })(),
        (async () => {
          for (let from = 0; ; from += 1000) {
            const { data, error } = await ctx.supabaseAdmin
              .from('user_roles')
              .select('user_id, role')
              .order('user_id', { ascending: true })
              .order('role', { ascending: true })
              .range(from, from + 999);
            if (error) throw error;
            roleRows.push(...(data || []));
            if (!data || data.length < 1000) break;
          }
        })(),
      ]);

      const rolesMap = new Map<string, string[]>();
      for (const row of roleRows) {
        const list = rolesMap.get(row.user_id) || [];
        list.push(String(row.role));
        rolesMap.set(row.user_id, list);
      }

      const users = profiles.map((p) => ({
        ...p,
        email: '',
        roles: rolesMap.get(p.id) || ['citizen'],
      }));

      res.json({ users });
    } catch {
      res.status(500).json({ error: 'Failed to list users.' });
    }
  });

  app.post(
    '/api/admin/users/:userId/roles',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      const targetUserId = String(req.params.userId || '').trim();
      const body = req.body as { role?: unknown; operation?: unknown; targetLabel?: unknown } | undefined;
      const role = typeof body?.role === 'string' ? body.role.trim() : '';
      const operation = body?.operation === 'revoke' ? 'revoke' : 'grant';
      const targetLabel = typeof body?.targetLabel === 'string' ? body.targetLabel.slice(0, 120) : targetUserId;

      if (!targetUserId || !VALID_ROLES.has(role)) {
        res.status(400).json({ code: 'INVALID_ROLE', error: 'Valid user ID and role are required.' });
        return;
      }

      // Enforce strict privilege boundary: only super_admin may grant/revoke admin or super_admin
      if ((role === 'admin' || role === 'super_admin') && !ctx.isSuperAdmin) {
        res.status(403).json({
          code: 'SUPER_ADMIN_REQUIRED',
          error: 'Only a Super Admin can grant or revoke Admin or Super Admin roles.',
        });
        return;
      }

      // Prevent removing own super_admin role accidentally
      if (operation === 'revoke' && role === 'super_admin' && targetUserId === ctx.userId) {
        res.status(400).json({
          code: 'SELF_LOCKOUT_BLOCKED',
          error: 'You cannot revoke your own Super Admin role.',
        });
        return;
      }

      try {
        if (operation === 'grant') {
          const { error } = await ctx.supabaseAdmin
            .from('user_roles')
            .upsert({ user_id: targetUserId, role, assigned_by: ctx.userId }, { onConflict: 'user_id,role' });
          if (error) {
            res.status(400).json({ error: 'Request failed. Please try again.' });
            return;
          }
        } else {
          const { error } = await ctx.supabaseAdmin
            .from('user_roles')
            .delete()
            .eq('user_id', targetUserId)
            .eq('role', role);
          if (error) {
            res.status(400).json({ error: 'Request failed. Please try again.' });
            return;
          }
        }

        await writeAuditLog(ctx, {
          action: operation === 'grant' ? `role.granted:${role}` : `role.revoked:${role}`,
          targetType: 'user_roles',
          targetId: targetUserId,
          targetLabel,
          moduleKey: 'platform',
          metadata: { role, operation },
        });

        res.json({ ok: true, userId: targetUserId, role, operation });
      } catch {
        res.status(500).json({ error: 'Failed to update user role.' });
      }
    },
  );

  app.post(
    '/api/admin/settings',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      const body = req.body as { key?: unknown; value?: unknown; description?: unknown; is_public?: unknown } | undefined;
      const key = typeof body?.key === 'string' ? body.key.trim().slice(0, 80) : '';
      const value = body?.value && typeof body.value === 'object' ? body.value : null;

      if (!key || !/^[a-z0-9_]+$/.test(key) || !value) {
        res.status(400).json({ error: 'Valid snake_case setting key and JSON object value are required.' });
        return;
      }

      const { error } = await ctx.supabaseAdmin.from('site_settings').upsert(
        {
          key,
          value,
          description: typeof body?.description === 'string' ? body.description.slice(0, 240) : '',
          is_public: Boolean(body?.is_public),
          updated_by: ctx.userId,
        },
        { onConflict: 'key' },
      );

      if (error) {
        res.status(400).json({ error: 'Request failed. Please try again.' });
        return;
      }

      await writeAuditLog(ctx, {
        action: 'site_settings.updated',
        targetType: 'site_settings',
        targetId: key,
        targetLabel: key,
        moduleKey: 'platform',
      });

      res.json({ ok: true, key });
    },
  );

  app.post(
    '/api/admin/notifications/broadcast',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      const body = req.body as Record<string, unknown> | undefined;
      const moduleKey =
        typeof body?.module_key === 'string' && VALID_MODULE_KEYS.has(body.module_key)
          ? body.module_key
          : 'platform';
      const category =
        typeof body?.category === 'string' &&
        ['appointment', 'learning', 'community', 'service_request', 'announcement', 'system'].includes(
          body.category,
        )
          ? body.category
          : 'announcement';
      const titleBn = typeof body?.title_bn === 'string' ? body.title_bn.trim().slice(0, 160) : '';
      const titleEn = typeof body?.title_en === 'string' ? body.title_en.trim().slice(0, 160) : '';
      const bodyBn = typeof body?.body_bn === 'string' ? body.body_bn.trim().slice(0, 600) : '';
      const bodyEn = typeof body?.body_en === 'string' ? body.body_en.trim().slice(0, 600) : '';
      const rawActionUrl = typeof body?.action_url === 'string' ? body.action_url.trim().slice(0, 200) : '';
      const safeActionUrl = rawActionUrl.startsWith('/') ? rawActionUrl : '/dashboard/notifications';

      if (!titleBn || !titleEn || !bodyBn || !bodyEn) {
        res.status(400).json({ error: 'Bilingual title and body (bn + en) are required.' });
        return;
      }

      const { data: profiles } = await ctx.supabaseAdmin.from('profiles').select('id').limit(250);
      const recipients = (profiles || []).map((p) => ({
        user_id: p.id,
        module_key: moduleKey,
        category,
        title_bn: titleBn,
        title_en: titleEn,
        body_bn: bodyBn,
        body_en: bodyEn,
        action_url: safeActionUrl,
      }));

      if (recipients.length > 0) {
        const { error } = await ctx.supabaseAdmin.from('notifications').insert(recipients);
        if (error) {
          res.status(400).json({ error: 'Request failed. Please try again.' });
          return;
        }
      }

      await writeAuditLog(ctx, {
        action: 'notifications.broadcast',
        targetType: 'notifications',
        targetId: moduleKey,
        targetLabel: titleEn,
        moduleKey,
        metadata: { recipientCount: recipients.length, category },
      });

      res.json({ ok: true, sentCount: recipients.length });
    },
  );

  // ---------------------------------------------------------------------------
  // PORASHONA 360 — AI LEARNING ASSISTANT ROUTES (SERVER-SIDE + RATE LIMITED)
  // ---------------------------------------------------------------------------
  app.get('/api/porashona/ai/status', statusRateLimit, (_req, res) => {
    const configured = Boolean(getConfiguredApiKey());
    res.json({
      configured,
      model: configured ? AI_MODEL : null,
      provider: 'gemini-server-side',
      rateLimitPerMinute: AI_RATE_LIMIT_PER_MIN,
    });
  });

  app.post('/api/porashona/ai/assist', aiRateLimit, async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    const mode = typeof body?.mode === 'string' && VALID_MODES.has(body.mode) ? body.mode : 'qa';
    const language: 'bn' | 'en' = body?.language === 'en' ? 'en' : 'bn';
    const classLabel = typeof body?.classLabel === 'string' ? body.classLabel.slice(0, 120) : '';
    const subjectLabel = typeof body?.subjectLabel === 'string' ? body.subjectLabel.slice(0, 120) : '';
    const chapterLabel = typeof body?.chapterLabel === 'string' ? body.chapterLabel.slice(0, 160) : '';
    const materialText = typeof body?.materialText === 'string' ? body.materialText.slice(0, 4000) : '';
    const rawHistory = Array.isArray(body?.history) ? body.history.slice(-8) : [];

    if (!prompt && !materialText) {
      res.status(400).json({
        error: 'Prompt or study material text is required.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    if (prompt.length > 3000) {
      res.status(400).json({
        error: 'Prompt exceeds maximum allowed length (3000 characters).',
        code: 'PROMPT_TOO_LONG',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error:
          language === 'bn'
            ? 'সার্ভারে GEMINI_API_KEY কনফিগার করা হয়নি। লাইভ এআই টিউটর সক্রিয় করতে সার্ভার এনভায়রনমেন্টে GEMINI_API_KEY সেট করুন।'
            : 'GEMINI_API_KEY is not configured on the server. Set GEMINI_API_KEY in server environment secrets to activate live AI tutoring.',
      });
      return;
    }

    const systemInstruction = buildSystemInstruction({
      mode,
      language,
      classLabel,
      subjectLabel,
      chapterLabel,
    });

    try {
      if (mode === 'generate_practice') {
        const userMessage = [
          `Topic / Request: ${prompt || chapterLabel || subjectLabel}`,
          materialText ? `Reference Study Material:\n${materialText}` : '',
          'Return 3 clear, accurate multiple-choice practice questions with 4 options each in both Bengali and English, plus a short hint and explanation.',
        ]
          .filter(Boolean)
          .join('\n\n');

        const response = await ai.models.generateContent({
          model: AI_MODEL,
          contents: userMessage,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                intro_bn: { type: Type.STRING },
                intro_en: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      prompt_bn: { type: Type.STRING },
                      prompt_en: { type: Type.STRING },
                      options_bn: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      options_en: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      hint_bn: { type: Type.STRING },
                      hint_en: { type: Type.STRING },
                      answer_explanation_bn: { type: Type.STRING },
                      answer_explanation_en: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          intro_bn?: string;
          intro_en?: string;
          questions?: Array<Record<string, unknown>>;
        };

        res.json({
          mode,
          model: AI_MODEL,
          aiGenerated: true,
          reply:
            language === 'bn'
              ? parsed.intro_bn || 'আপনার নির্বাচিত অধ্যায়ের ওপর ৩টি অনুশীলন প্রশ্ন তৈরি করা হয়েছে:'
              : parsed.intro_en || 'Here are 3 practice questions tailored to your selected topic:',
          practiceQuestions: Array.isArray(parsed.questions) ? parsed.questions : [],
        });
        return;
      }

      const historyBlock = rawHistory
        .map((m) => {
          const item = m as { role?: unknown; content?: unknown };
          const role = item.role === 'assistant' ? 'Tutor' : 'Student';
          const content = typeof item.content === 'string' ? item.content.slice(0, 1200) : '';
          return content ? `${role}: ${content}` : '';
        })
        .filter(Boolean)
        .join('\n');

      const composedPrompt = [
        historyBlock ? `Previous conversation:\n${historyBlock}` : '',
        materialText ? `Study material provided by student:\n${materialText}` : '',
        `Current student request:\n${prompt || 'Please summarize this study material clearly.'}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: composedPrompt,
        config: {
          systemInstruction,
        },
      });

      const replyText = (response.text ?? '').trim();
      if (!replyText) {
        res.status(502).json({
          code: 'EMPTY_AI_RESPONSE',
          error: 'The AI tutor returned an empty response. Please try again.',
        });
        return;
      }

      res.json({
        mode,
        model: AI_MODEL,
        aiGenerated: true,
        reply: replyText,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected AI service error';
      console.error('AI assist error:', message);
      const isAuthErr = /API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(message);
      const isQuotaErr = /RESOURCE_EXHAUSTED|429/i.test(message);

      res.status(isAuthErr ? 403 : isQuotaErr ? 429 : 502).json({
        code: isAuthErr ? 'API_KEY_INVALID' : isQuotaErr ? 'RATE_LIMITED' : 'AI_UPSTREAM_ERROR',
        error: isAuthErr
          ? 'The server Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.'
          : isQuotaErr
          ? 'AI tutor rate limit reached. Please wait a moment and try again.'
          : 'AI tutor request could not be completed. Please try again shortly.',
        detail: message,
      });
    }
  });

  // ---------------------------------------------------------------------------
  // PORASHONA 360 — LEAK-PROOF QUIZ & EXAM ROUTES (NO PRE-SUBMISSION ANSWER KEYS)
  // ---------------------------------------------------------------------------
  app.get('/api/porashona/quizzes', (req, res) => {
    const gradeFilter = req.query.grade ? Number(req.query.grade) : null;
    const modeFilter = typeof req.query.mode === 'string' ? req.query.mode : null;
    const difficultyFilter = typeof req.query.difficulty === 'string' ? req.query.difficulty : null;

    let quizzes = getPublicQuizSummaries();
    if (gradeFilter && Number.isFinite(gradeFilter)) {
      quizzes = quizzes.filter((q) => q.grade_number === gradeFilter);
    }
    if (modeFilter && modeFilter !== 'all') {
      quizzes = quizzes.filter((q) => q.mode === modeFilter);
    }
    if (difficultyFilter && difficultyFilter !== 'all') {
      quizzes = quizzes.filter((q) => q.difficulty === difficultyFilter);
    }

    res.json({ quizzes });
  });

  app.get('/api/porashona/quizzes/:id', (req, res) => {
    const quizData = getSanitizedQuizById(req.params.id);
    if (!quizData) {
      res.status(404).json({ error: 'Quiz not found.' });
      return;
    }
    res.json(quizData);
  });

  app.post('/api/porashona/quizzes/:id/submit', quizSubmitRateLimit, (req, res) => {
    const body = req.body as { answers?: Record<string, number>; durationSeconds?: number } | undefined;
    const answers = body?.answers && typeof body.answers === 'object' ? body.answers : {};
    const durationSeconds = typeof body?.durationSeconds === 'number' ? body.durationSeconds : 0;

    const result = gradeServerQuiz(req.params.id, answers, durationSeconds);
    if (!result) {
      res.status(404).json({ error: 'Quiz not found.' });
      return;
    }

    res.json({ result });
  });

  // ---------------------------------------------------------------------------
  // GRAMVERSE — BANGLADESH NATIONAL LOCATION DIRECTORY (PUBLIC READ ROUTES)
  // ---------------------------------------------------------------------------
  const isLocationLevel = (val: unknown): val is BangladeshLocationLevel =>
    typeof val === 'string' && (ALL_LOCATION_LEVELS as string[]).includes(val);

  const parseBranch = (val: unknown): LocationBranch | null =>
    val === 'rural' || val === 'urban' ? val : null;

  app.get('/api/locations/stats', locationReadRateLimit, async (_req, res) => {
    try {
      const stats = await getLocationStats(createSupabaseAdminClient());
      res.json(stats);
    } catch {
      res.status(500).json({ error: 'Failed to load Bangladesh location statistics.' });
    }
  });

  app.get('/api/locations/children', locationReadRateLimit, async (req, res) => { const requestedLevel = req.query.level; if (requestedLevel === 'ward' || requestedLevel === 'mouza' || requestedLevel === 'village' || requestedLevel === 'mahalla') { await refreshSupabaseOverlay(createSupabaseAdminClient()); } else { void refreshSupabaseOverlay(createSupabaseAdminClient()); };
    const level = req.query.level;
    if (!isLocationLevel(level)) {
      res.status(400).json({ error: 'Valid administrative level query parameter is required.' });
      return;
    }
    const parentId = typeof req.query.parentId === 'string' && req.query.parentId.trim()
      ? req.query.parentId.trim()
      : null;
    const branch = parseBranch(req.query.branch);
    const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 120) : '';
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 100;

    res.json(
      getLocationChildren({
        level,
        parentId,
        branch,
        search,
        page,
        pageSize,
        includeInactive: false,
      }),
    );
  });

  app.get('/api/locations/urban-bodies/:districtId', locationReadRateLimit, (req, res) => {
    const districtId = String(req.params.districtId || '').trim();
    if (!districtId) {
      res.status(400).json({ error: 'District ID is required.' });
      return;
    }
    res.json(getUrbanBodiesForDistrict(districtId));
  });

  app.get('/api/locations/search', locationReadRateLimit, async (req, res) => { await refreshSupabaseOverlay(createSupabaseAdminClient());;
    const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : '';
    const levelParam = req.query.level;
    const level: BangladeshLocationLevel | 'all' = isLocationLevel(levelParam) ? levelParam : 'all';
    const branchParam = req.query.branch;
    const branch: LocationBranch | 'all' =
      branchParam === 'rural' || branchParam === 'urban' ? branchParam : 'all';
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;

    res.json(searchLocations({ q, level, branch, page, pageSize, includeInactive: false }));
  });

  app.get('/api/locations/resolve/:id', locationReadRateLimit, async (req, res) => {
      await refreshSupabaseOverlay(createSupabaseAdminClient());
    const id = String(req.params.id || '').trim();
    const resolved = resolveLocationById(id);
    if (!resolved) {
      res.status(404).json({ error: 'Location not found.' });
      return;
    }
    res.json(resolved);
  });

  app.post(
    '/api/locations/resolve-selection',
    locationReadRateLimit,
    async (req, res) => {
      await refreshSupabaseOverlay(createSupabaseAdminClient());
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const result = resolveSelectionSummary(body);
    if (!result.valid) {
      res.status(400).json({ error: result.error || 'Invalid location selection.' });
      return;
    }
    res.json(result);
  });

  app.get('/api/locations/template/:level', locationReadRateLimit, (req, res) => {
    const level = req.params.level;
    if (!isLocationLevel(level)) {
      res.status(400).json({ error: 'Invalid location level for template download.' });
      return;
    }
    const csv = buildImportTemplateCsv(level);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="banglaverse_${level}_import_template.csv"`,
    );
    res.send(`\uFEFF${csv}`);
  });

  // ---------------------------------------------------------------------------
  // ADMIN LOCATION MANAGEMENT ROUTES (STRICT SERVER-SIDE RBAC + AUDIT LOGGED)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/admin/locations',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      await refreshSupabaseOverlay(ctx.supabaseAdmin);
    const level = req.query.level;
    if (!isLocationLevel(level)) {
      res.status(400).json({ error: 'Valid administrative level is required.' });
      return;
    }
    const parentId = typeof req.query.parentId === 'string' && req.query.parentId.trim()
      ? req.query.parentId.trim()
      : null;
    const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 120) : '';
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 25;
    const includeInactive = req.query.includeInactive !== 'false';

    res.json(
      getLocationChildren({
        level,
        parentId,
        search,
        page,
        pageSize,
        includeInactive,
      }),
    );
  });

  app.post('/api/admin/locations', adminRateLimit, requireAdminAuth, async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      await refreshSupabaseOverlay(ctx.supabaseAdmin);
    const body = (req.body || {}) as Record<string, unknown>;
    if (!isLocationLevel(body.administrative_level)) {
      res.status(400).json({ error: 'Valid administrative_level is required.' });
      return;
    }

    const result = await adminCreateLocation(
      {
        administrative_level: body.administrative_level,
        parent_id: typeof body.parent_id === 'string' && body.parent_id.trim() ? body.parent_id.trim() : null,
        name_bn: typeof body.name_bn === 'string' ? body.name_bn.slice(0, 160) : '',
        name_en: typeof body.name_en === 'string' ? body.name_en.slice(0, 160) : '',
        aliases: Array.isArray(body.aliases)
          ? body.aliases.map((a) => String(a).slice(0, 120)).slice(0, 15)
          : [],
        bbs_code: typeof body.bbs_code === 'string' ? body.bbs_code.slice(0, 40) : null,
        postcode: typeof body.postcode === 'string' ? body.postcode.slice(0, 20) : null,
        ward_number: typeof body.ward_number === 'number' ? body.ward_number : null,
        location_type:
          body.location_type === 'rural' || body.location_type === 'urban' || body.location_type === 'both'
            ? body.location_type
            : undefined,
        verification_status:
          body.verification_status === 'verified' ||
          body.verification_status === 'pending_review' ||
          body.verification_status === 'unverified'
            ? body.verification_status
            : 'pending_review',
      },
      ctx.supabaseAdmin,
    );

    if (result.error || !result.record) {
      res.status(400).json({ error: result.error || 'Could not create location record.' });
      return;
    }

    await writeAuditLog(ctx, {
      action: `location.created:${result.record.administrative_level}`,
      targetType: result.record.administrative_level,
      targetId: result.record.id,
      targetLabel: `${result.record.name_en} (${result.record.name_bn})`,
      moduleKey: 'gramverse',
      metadata: { bbs_code: result.record.bbs_code, parent_id: result.record.parent_id },
    });

    res.status(201).json({ record: result.record });
  });

  app.patch('/api/admin/locations/:id', adminRateLimit, requireAdminAuth, async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      await refreshSupabaseOverlay(ctx.supabaseAdmin);
    const id = String(req.params.id || '').trim();
    const body = (req.body || {}) as Record<string, unknown>;

    const result = await adminUpdateLocation(
      id,
      {
        name_bn: typeof body.name_bn === 'string' ? body.name_bn.slice(0, 160) : undefined,
        name_en: typeof body.name_en === 'string' ? body.name_en.slice(0, 160) : undefined,
        aliases: Array.isArray(body.aliases)
          ? body.aliases.map((a) => String(a).slice(0, 120)).slice(0, 15)
          : undefined,
        bbs_code:
          body.bbs_code === null
            ? null
            : typeof body.bbs_code === 'string'
            ? body.bbs_code.slice(0, 40)
            : undefined,
        parent_id:
          body.parent_id === null
            ? null
            : typeof body.parent_id === 'string'
            ? body.parent_id.trim()
            : undefined,
        is_active: typeof body.is_active === 'boolean' ? body.is_active : undefined,
        verification_status:
          body.verification_status === 'verified' ||
          body.verification_status === 'pending_review' ||
          body.verification_status === 'unverified'
            ? body.verification_status
            : undefined,
      },
      ctx.supabaseAdmin,
    );

    if (result.error || !result.record) {
      res.status(400).json({ error: result.error || 'Could not update location record.' });
      return;
    }

    await writeAuditLog(ctx, {
      action: `location.updated:${result.record.administrative_level}`,
      targetType: result.record.administrative_level,
      targetId: result.record.id,
      targetLabel: `${result.record.name_en} (${result.record.name_bn})`,
      moduleKey: 'gramverse',
      metadata: {
        is_active: result.record.is_active,
        verification_status: result.record.verification_status,
      },
    });

    res.json({ record: result.record });
  });

  app.get('/api/admin/locations/integrity', adminRateLimit, requireAdminAuth, async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      await refreshSupabaseOverlay(ctx.supabaseAdmin);
    res.json(runIntegrityDiagnostics());
  });

  app.get(
    '/api/admin/locations/import-logs',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      res.json({ logs: await listLocationImportLogs(ctx.supabaseAdmin) });
    },
  );

  app.post(
    '/api/admin/locations/import/validate',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      await refreshSupabaseOverlay(ctx.supabaseAdmin);
      const body = (req.body || {}) as Record<string, unknown>;
      const fileFormat =
        body.fileFormat === 'csv' || body.fileFormat === 'xlsx' || body.fileFormat === 'json'
          ? body.fileFormat
          : null;
      const targetLevel = isLocationLevel(body.targetLevel) ? body.targetLevel : null;
      const fileName = typeof body.fileName === 'string' ? body.fileName.slice(0, 180) : 'dataset';

      if (!fileFormat || !targetLevel) {
        res.status(400).json({ error: 'Valid fileFormat (csv/xlsx/json) and targetLevel are required.' });
        return;
      }

      try {
        const { report } = await validateLocationImport({
          fileName,
          fileFormat,
          targetLevel,
          contentBase64: typeof body.contentBase64 === 'string' ? body.contentBase64 : undefined,
          textContent: typeof body.textContent === 'string' ? body.textContent : undefined,
        });
        res.json({ report });
      } catch (err: unknown) {
        res.status(400).json({
          error:
            err instanceof Error
              ? `Could not parse import file: ${err.message}`
              : 'Could not parse uploaded dataset file.',
        });
      }
    },
  );

  app.post(
    '/api/admin/locations/import/commit',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      await refreshSupabaseOverlay(ctx.supabaseAdmin);
      const body = (req.body || {}) as Record<string, unknown>;
      const fileFormat =
        body.fileFormat === 'csv' || body.fileFormat === 'xlsx' || body.fileFormat === 'json'
          ? body.fileFormat
          : null;
      const targetLevel = isLocationLevel(body.targetLevel) ? body.targetLevel : null;
      const fileName = typeof body.fileName === 'string' ? body.fileName.slice(0, 180) : 'dataset';

      if (!fileFormat || !targetLevel) {
        res.status(400).json({ error: 'Valid fileFormat (csv/xlsx/json) and targetLevel are required.' });
        return;
      }

      try {
        const result = await commitLocationImport(
          {
            fileName,
            fileFormat,
            targetLevel,
            contentBase64: typeof body.contentBase64 === 'string' ? body.contentBase64 : undefined,
            textContent: typeof body.textContent === 'string' ? body.textContent : undefined,
            actorEmail: ctx.email,
          },
          ctx.supabaseAdmin,
        );

        await writeAuditLog(ctx, {
          action: result.error
            ? `location.import_failed:${targetLevel}`
            : `location.import_committed:${targetLevel}`,
          targetType: 'location_import_logs',
          targetId: result.log.id,
          targetLabel: `${fileName} (+${result.log.inserted_count})`,
          moduleKey: 'gramverse',
          metadata: {
            batch_code: result.log.batch_code,
            inserted: result.log.inserted_count,
            duplicates: result.log.skipped_duplicates,
            errors: result.log.error_count,
          },
        });

        if (result.error) {
          res.status(502).json(result);
          return;
        }
        res.status(201).json(result);
      } catch (err: unknown) {
        res.status(400).json({
          error:
            err instanceof Error
              ? `Import failed: ${err.message}`
              : 'Could not commit location dataset import.',
        });
      }
    },
  );

  app.post(
    '/api/admin/locations/import/rollback/:batchId',
    adminRateLimit,
    requireAdminAuth,
    async (req: AdminRequest, res) => {
      const ctx = req.adminContext!;
      const batchId = String(req.params.batchId || '').trim();
      const result = await rollbackLocationImportBatch(batchId, ctx.supabaseAdmin);
      if (!result.ok) {
        res.status(400).json({ error: result.error || 'Rollback failed.' });
        return;
      }

      await writeAuditLog(ctx, {
        action: 'location.import_rolled_back',
        targetType: 'location_import_logs',
        targetId: batchId,
        targetLabel: `Rolled back ${result.removedCount} records`,
        moduleKey: 'gramverse',
        metadata: { removedCount: result.removedCount },
      });

      res.json(result);
    },
  );

  // Return JSON 404 for unknown API paths rather than serving SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ---------------------------------------------------------------------------
  // Final JSON error handler for any route error (no HTML error pages).
  app.use(jsonErrorHandler);

  // ---------------------------------------------------------------------------
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC BUNDLE
  // ---------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  if (!process.env.VERCEL) app.listen(PORT, '0.0.0.0', () => {
    console.log(`BANGLAVERSE full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BANGLAVERSE server:', err);
  process.exit(1);
});
