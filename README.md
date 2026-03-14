# ProcedureFlow

ProcedureFlow is a Next.js medical procedure documentation platform built from your build guide and blueprint, using:

- Next.js App Router
- TypeScript
- Supabase for database, auth, and storage
- Vercel for deployment

## Included product areas

- landing page for ProcedureFlow
- login and register flows
- dashboard shell with navigation
- procedures list, new procedure wizard, live procedure detail, and report preview
- patients list and patient detail pages
- analytics dashboard
- settings area for templates, integrations, and roles
- API routes for procedures, voice, reports, billing, analytics, AI insights, and HL7 webhook ingestion
- Supabase SQL schema with RLS foundations

## Project structure

- `src/app` App Router pages and API routes
- `src/components` UI, procedure, analytics, and layout components
- `src/lib` Supabase helpers, mock data, PDF generation, AI placeholders, and FHIR mapper
- `src/types` database and procedure types
- `supabase/schema.sql` full SQL setup

## Environment variables

Create `.env.local` from `.env.example` and add:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=your-openai-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Supabase setup

1. Create a new project in Supabase.
2. Put `DATABASE_URL` in `.env.local`.
3. Run database setup from code (no manual copy/paste needed):

```bash
npm run db:schema
npm run db:seed
```

4. If you need a clean rebuild:

```bash
npm run db:reset
```

5. Create a storage bucket named `reports`.
6. Add your project URL, anon key, and service role key to `.env.local`.

## Local development

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open `http://localhost:3000`

If Supabase keys are not configured, the UI still runs with fallback demo data.

## Vercel deployment

1. Push the repo to GitHub.
2. Import the repo into Vercel.
3. Add the same environment variables in Vercel.
4. Deploy.

## Notes

- The app is fully structured for Supabase and Vercel deployment.
- Some AI and storage flows use safe fallback/demo behavior until live keys and storage buckets are configured.
- Replace the fallback logic in `src/lib/ai/*` with live OpenAI requests once your deployment secrets are ready.
