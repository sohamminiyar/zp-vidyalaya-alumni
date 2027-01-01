# Supabase Setup — ZP Vidyalaya Alumni Directory

Follow these steps once you create your new Supabase project.

## 1. Run the Migration
1. Open your Supabase project dashboard.
2. Go to **SQL Editor** → **New query**.
3. Copy the entire contents of [`migrations/001_initial_schema.sql`](./migrations/001_initial_schema.sql).
4. Click **Run**.

This creates:
- Tables: `public.alumni`, `public.import_jobs`, `public.import_row_issues`
- Indexes (including foreign-key indexes and the deduplication index)
- `updated_at` trigger on `public.alumni`
- RLS enabled on all 3 tables (no public read/write on raw tables)
- Public read-only view `public.alumni_directory` (exposes published profiles including `phone`, `classmates`, and `photo_path`; hides `raw_data` and import metadata)
- Public read-only Storage bucket `alumni-photos` (10 MB limit, JPEG/PNG/WebP)

## 2. Connect the Frontend
1. In Supabase, go to **Project Settings** → **API** (or **Data API** / **API Keys**).
2. Copy:
   - **Project URL**
   - **anon / publishable key** (never the `service_role` key!)
3. Copy `frontend/.env.example` to `frontend/.env` and fill in:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```

## 3. Importing Alumni Data (One-Shot)
When we import your PDF / CSV / Excel data, the Python importer will use the `service_role` key from a local untracked `.env` file (`data-importer/.env`) — never committed to Git and never placed in `frontend/`.
