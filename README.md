# ZP Vidyalaya — Alumni Directory

A simple, welcoming, mobile-first digital alumni directory for **ZP Vidyalaya** built to help former students discover classmates, explore professional journeys, and reconnect for alumni meetups.

🌐 **Live Site:** [zp-vidyalaya-alumni.soham-miniyar.workers.dev](https://zp-vidyalaya-alumni.soham-miniyar.workers.dev)

---

## Features

- **Public, Zero-Login Directory** — Browse alumni profiles directly without creating an account.
- **English & मराठी (Devanagari) Support** — Search and view original responses using `Inter` and `Noto Sans Devanagari` typography.
- **Search, Filter & Sort** — Debounced search across name, occupation, organization, and location; filter by **Batch (Passing Year)**, **Occupation**, and **Location**; sort by name, batch, or newest additions.
- **Shareable URLs & Pagination** — All search/filter/sort/page states sync to URL query parameters.
- **Rich Alumni Profiles** — Portrait with graceful default avatar fallback, occupation, organization, location, contact number, qualification, classmates, achievements, and school memories. Empty fields are omitted cleanly.
- **Warm Heritage Design** — Clean, minimalist, accessible, and responsive across mobile, tablet, and desktop.
- **Read-Only Public Security** — Base tables are locked down with PostgreSQL Row Level Security (RLS); visitors only query the curated `alumni_directory` view and read-only `alumni-photos` storage bucket.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript 6 |
| Styling | Tailwind CSS v4, *Warm Heritage* tokens, Lucide React |
| Routing & State | React Router v7, TanStack Query v5 |
| Database & Storage | Supabase PostgreSQL, RLS, `alumni_directory` view, Supabase Storage |
| Hosting | Cloudflare Workers (Static Assets with SPA routing) |
| Data Ingestion | One-shot import pipeline (PDF / CSV / Excel → Supabase) |

---

## Project Structure

```text
zp-vidyalaya-alumni/
├── frontend/                  # React + Vite + TypeScript public web app
│   ├── public/                # Logo & default avatar SVG
│   ├── src/
│   │   ├── components/        # Reusable UI, layout, search, alumni cards
│   │   ├── hooks/             # useDebounce and helpers
│   │   ├── pages/             # Home, Directory, AlumniProfile, NotFound
│   │   ├── routes/            # React Router configuration
│   │   ├── services/          # Typed Supabase client & read-only queries
│   │   ├── styles/            # Tailwind v4 & Warm Heritage theme tokens
│   │   └── types/             # TypeScript interfaces for alumni_directory
│   ├── wrangler.jsonc         # Cloudflare Workers Static Assets config
│   └── .env.example           # Public Supabase environment variable template
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── README.md              # Database setup instructions
└── implementation_plan.md     # Architectural blueprint & technical spec
```

---

## Routes

| Route | Description |
| --- | --- |
| `/` | Homepage with live alumni count, quick search, Featured Alumni, and Explore by Batch |
| `/alumni` | Searchable, filterable, paginated alumni directory |
| `/alumni/:id` | Individual alumni profile page |

---

## Local Development

### Prerequisites
- Node.js 20+ (22 recommended)
- A Supabase project initialized with [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)

### Setup
```bash
git clone https://github.com/sohamminiyar/zp-vidyalaya-alumni.git
cd zp-vidyalaya-alumni/frontend
npm install
cp .env.example .env
```

Add your **public** Supabase credentials to `frontend/.env`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

> Never commit `.env` files or place a `service_role` key inside `frontend/`.

### Run & Verify
```bash
npm run dev        # Start local dev server
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint check
npm run build      # Typecheck + production build to dist/
```

---

## Database & Security Model

- `public.alumni` — Stores alumni profiles, source metadata, and audit `raw_data`. RLS enabled; no public write or direct read policies.
- `public.import_jobs` & `public.import_row_issues` — Track import runs and data/photo warnings. RLS enabled; inaccessible to anonymous visitors.
- `public.alumni_directory` — Read-only SQL view exposing published records to visitors without exposing `raw_data` or import metadata.
- `alumni-photos` — Public read-only Supabase Storage bucket (10 MB limit, JPEG/PNG/WebP). Writes require the server-side `service_role` key.

See [`supabase/README.md`](supabase/README.md) for full database setup steps.

---

## Deployment (Cloudflare Workers)

Configured via [`frontend/wrangler.jsonc`](frontend/wrangler.jsonc) to serve `frontend/dist` with SPA fallback (`not_found_handling: "single-page-application"`).

Build settings for automatic Git deployments:
- **Root directory:** `frontend`
- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Environment variables:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `NODE_VERSION=22`

---

## Current Status

- [x] Supabase schema, RLS, `alumni_directory` view & `alumni-photos` storage bucket
- [x] Responsive public website (Home, Directory, Profile) with *Warm Heritage* theme
- [x] Initial 34 alumni responses imported from Google Forms export (Marathi & English)
- [x] Deployed live on Cloudflare Workers with SPA routing
- [ ] Migrate 27 Google Drive profile photos into Supabase Storage (awaiting Drive folder access)
- [ ] Verify 1 flagged phone record against original Google Form response
