# BANGLAVERSE — Production & Vercel Deployment Guide

BANGLAVERSE is a full-stack TypeScript application powered by **React 19 + Vite 8 + Tailwind CSS v4** on the frontend, **Express (`server.ts`)** for secure server-side API routes (`/api/porashona/*`, `/api/admin/*`, `/api/system/status`), **Supabase (PostgreSQL + Auth + Storage + RLS)** for persistence, and **Google Gemini (`@google/genai`)** for the PORASHONA 360 AI Learning Assistant.

> **Important**: This repository is prepared for deployment; it has **not** been deployed to a live Vercel or Supabase production instance yet. Complete the steps below using your own project credentials.

---

## 1. Environment Variables Checklist

Copy `.env.example` to `.env` locally (never commit `.env`), or enter these variables in your hosting provider's Secrets / Environment Variables dashboard:

| Variable | Scope | Required For |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Public Browser | Live Supabase Authentication & RLS queries |
| `VITE_SUPABASE_ANON_KEY` | Public Browser | Live Supabase Authentication & RLS queries |
| `SUPABASE_URL` | Server Only | Server-side `/api/admin/*` JWT & RBAC checks |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Secret** | Server-side `/api/admin/*` role writes & audit logs |
| `GEMINI_API_KEY` | **Server Secret** | PORASHONA 360 AI Learning Assistant (`/api/porashona/ai/*`) |
| `APP_URL` | Server | Canonical application URL |
| `PORT` | Server | Server port (defaults to `3000`) |
| `RESEND_API_KEY` | **Server Secret** (Optional) | Future email notifications |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Optional | Future Web Push notifications |

**Security rule**: Never place `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in any `VITE_*` variable.

---

## 2. Supabase Database & Auth Setup

1. Create a Supabase project (recommended region: **Singapore `ap-southeast-1`** or **Mumbai `ap-south-1`**).
2. Run all **5 SQL migrations** in chronological order inside **Supabase SQL Editor**:
   1. `supabase/migrations/20260101000000_banglaverse_foundation.sql`
   2. `supabase/migrations/20260102000000_gramverse_probashi.sql`
   3. `supabase/migrations/20260103000000_porashona_360.sql`
   4. `supabase/migrations/20260104000000_digital_doctor_khana.sql`
   5. `supabase/migrations/20260105000000_banglaverse_central_integration.sql`
3. Register your primary admin account in the app, then promote it once in the Supabase SQL Editor:
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   SELECT id, 'super_admin'::public.banglaverse_role
   FROM auth.users
   WHERE email = 'your-admin-email@example.com'
   ON CONFLICT (user_id, role) DO NOTHING;
   ```
4. Under **Authentication → URL Configuration**, add your production domain to **Site URL** and **Redirect URLs** (`/dashboard`, `/login`).

---

## 3. AI API Setup (PORASHONA 360)

1. Generate a Gemini API key in Google AI Studio.
2. Add `GEMINI_API_KEY` to your server environment secrets (never browser code).
3. Verify `/api/porashona/ai/status` returns `{"configured": true, "model": "gemini-4-hydrogen", "rateLimitPerMinute": 15}`.
4. If `GEMINI_API_KEY` is omitted, the AI Tutor displays an honest configuration notice rather than simulating live AI responses.

---

## 4. Deploying BANGLAVERSE (Vercel + Express Backend)

BANGLAVERSE supports two production deployment topologies:

### Option A: Full-Stack Single-Container Node Hosting (Recommended for Express + Vite)
Run on any Node 20+ host (Render, Fly.io, Cloud Run, Railway, or VPS):
```bash
npm install
npm run build
NODE_ENV=production npm start
```
Express serves both the compiled Vite production bundle (`dist/`) and all `/api/*` endpoints from a single origin on `PORT` (default `3000`).

### Option B: Vercel Frontend (`vercel.json`) + Hosted Express API
1. Push this repository to GitHub/GitLab/Bitbucket and import it into **Vercel**.
2. Vercel automatically detects `vercel.json` (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Vercel Project Settings → Environment Variables**.
4. Deploy the Express server (`server.ts`) to your Node runtime with `GEMINI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`, and add a rewrite in `vercel.json` routing `/api/(.*)` to your hosted Express backend URL (or port the Express handlers into Vercel Serverless Functions under `/api/*.ts`).

---

## 5. Production Launch Checklist

- [ ] All 5 Supabase SQL migrations executed without errors and RLS verified on every table.
- [ ] Initial `super_admin` assigned via SQL; standard signups receive only `citizen` role.
- [ ] `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` set strictly in server environment secrets.
- [ ] `/api/system/status` reports `serverHealthy: true` and expected configured integrations.
- [ ] Verified real doctor credentials, hospital hours, and local service directories onboarded via `/admin` before removing sample indicators.
- [ ] `npm run lint` (`tsc --noEmit`) and `npm run build` pass cleanly with zero errors.
- [ ] Dependency audit (`bun audit` / `npm audit`) reports zero high/critical vulnerabilities.
- [ ] Mobile navigation, bilingual (`bn`/`en`) toggle, Splash Screen, Unified Search (`Ctrl+K`), User Dashboard, and all 4 modules tested on desktop and mobile viewports.
