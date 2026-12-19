# Nazrene AI — Business Automation & AI Solutions Platform

## Required Environment Variables

Configure these variables on the server (never expose `DEEPSEEK_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in client/VITE variables):

| Variable | Required | Purpose |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | Yes (for Mara AI) | Server-side DeepSeek API key |
| `DEEPSEEK_BASE_URL` | No (defaults to `https://api.deepseek.com`) | DeepSeek API base URL |
| `DEEPSEEK_MODEL` | No (defaults to `deepseek-chat`) | Configurable DeepSeek chat model |
| `SUPABASE_URL` | Yes | Existing Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes (for Admin login) | Supabase project anon/public key used server-side for Auth sign-in |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side Supabase service role key (never sent to browser) |
| `ADMIN_ALLOWED_EMAILS` | Recommended | Comma-separated list of Supabase Auth emails allowed into `/admin` |

## Existing Supabase Integration (Non-Destructive)

This application connects to your **existing** Supabase project and reads/writes to your existing `conversations`, `messages`, and `leads` tables without dropping or recreating tables.

### Expected Columns

- `conversations`: `id`, `title`, `channel`, `visitor_name`, `status`, `created_at`, `updated_at`
- `messages`: `id`, `conversation_id`, `role`, `content`, `created_at`
- `leads`: `id`, `conversation_id`, `name`, `email`, `phone`, `company`, `industry`, `service_interest`, `notes`, `status`, `source`, `is_demo`, `created_at`, `updated_at`

If your existing tables are missing any optional columns above, you can add them non-destructively in the Supabase SQL Editor (and enable RLS so anonymous browser clients have no unrestricted table access):

```sql
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
```

Create at least one administrator account in **Supabase Dashboard -> Authentication -> Users** and add that email to `ADMIN_ALLOWED_EMAILS`.

## Local Testing

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Vercel Deployment

- **Node / Cloud Run**: `npm run build` followed by `npm start` (`node server.ts`).
- **Vercel**:
  - `vercel.json` builds the Vite frontend into `dist/` (`npm run build`), routes `/api` and `/api/*` to the serverless Express function (`api/index.ts`, `maxDuration: 60`), and falls back all other paths to `/index.html` for React Router SPA refresh support.
  - Set these environment variables in **Vercel Project Settings → Environment Variables** (never prefix secrets with `VITE_`):
    - `DEEPSEEK_API_KEY` (required for live Mara AI)
    - `DEEPSEEK_BASE_URL` (optional, defaults to `https://api.deepseek.com`)
    - `DEEPSEEK_MODEL` (optional, defaults to `deepseek-chat`)
    - `SUPABASE_URL` (required)
    - `SUPABASE_ANON_KEY` (required for `/admin` sign-in)
    - `SUPABASE_SERVICE_ROLE_KEY` (required, server-side only)
    - `ADMIN_ALLOWED_EMAILS` (recommended, comma-separated list of authorized admin emails)
    - `SESSION_SECRET` (recommended on Vercel: a long random string so signed conversation tokens stay valid across serverless cold starts and instances)
  - Run `supabase/migrations/20261218_cms_schema.sql` in the Supabase SQL Editor to enable persistent CMS drafts/publishing, activity logs, and the `site-media` Storage bucket.
  - Note: In-memory API rate limiting in `server/rateLimit.ts` operates per warm serverless instance on Vercel. For strict global rate limiting across regions/instances, add Vercel Firewall/WAF rate rules or an external store such as Upstash Redis.

