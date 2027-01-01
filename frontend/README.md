# ZP Vidyalaya — Alumni Directory (Frontend)

Public read-only React + Vite + TypeScript web application connected to Supabase.

## Prerequisites
- Node.js 20+
- A Supabase project initialized with [`../supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql)

## Local Development
```bash
npm install
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

## Scripts
- `npm run dev` — start local Vite dev server
- `npm run build` — typecheck (`tsc -b`) and build production bundle
- `npm run typecheck` — run strict TypeScript type checking
- `npm run lint` — run ESLint
- `npm run preview` — preview built bundle locally

## Routes
- `/` — Public homepage
- `/alumni` — Public alumni directory (search, filter, paginate)
- `/alumni/:id` — Individual alumni profile
