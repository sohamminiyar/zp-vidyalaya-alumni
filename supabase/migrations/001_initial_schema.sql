-- =============================================================================
-- ZP Vidyalaya - Alumni Directory
-- Migration: 001_initial_schema.sql
--
-- Scope (confirmed):
--   - Public read-only directory (no auth, no admin UI).
--   - All profile fields listed in `alumni_directory` are publicly readable,
--     including `phone`, `classmates`, and profile photos.
--   - Base tables (`alumni`, `import_jobs`, `import_row_issues`) stay locked
--     down with RLS and no anon/authenticated policies so public visitors
--     cannot read internal audit columns (`raw_data`, `source_identifier`, etc.)
--     or perform INSERT / UPDATE / DELETE.
--   - Writes happen exclusively via `service_role` (Python importer or SQL Editor).
--
-- Note on `alumni_directory` view:
--   Intentionally left as default (owner-executed, NOT `security_invoker = true`)
--   so `anon` can read published public columns without needing SELECT on
--   `public.alumni`. Do not enable `security_invoker` on this view unless you
--   also add a SELECT policy on `public.alumni`.
-- =============================================================================

-- 1. Trigger helper for updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 2. Primary alumni table
create table if not exists public.alumni (
  id uuid primary key default gen_random_uuid(),

  full_name text not null,
  passing_year integer,

  classmates text,
  occupation text,
  organization text,
  location text,
  qualification text,
  achievements text,
  school_memories text,

  phone text,
  photo_path text,

  source_type text not null default 'MANUAL'
    check (source_type in ('PDF', 'CSV', 'EXCEL', 'MANUAL')),
  source_identifier text,

  raw_data jsonb not null default '{}'::jsonb,

  verification_status text not null default 'PENDING'
    check (verification_status in ('PENDING', 'VERIFIED', 'NEEDS_REVIEW')),

  photo_status text not null default 'NOT_PROVIDED'
    check (photo_status in ('NOT_PROVIDED', 'PENDING', 'UPLOADED', 'FAILED')),

  is_published boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint valid_passing_year
    check (passing_year is null or passing_year between 1900 and 2100)
);

drop trigger if exists alumni_set_updated_at on public.alumni;
create trigger alumni_set_updated_at
  before update on public.alumni
  for each row
  execute function public.set_updated_at();

create unique index if not exists alumni_source_identifier_unique
  on public.alumni (source_type, source_identifier)
  where source_identifier is not null;

create index if not exists alumni_passing_year_idx
  on public.alumni (passing_year);

create index if not exists alumni_location_idx
  on public.alumni (location);

create index if not exists alumni_occupation_idx
  on public.alumni (occupation);

create index if not exists alumni_name_idx
  on public.alumni (full_name);

create index if not exists alumni_published_year_idx
  on public.alumni (passing_year, full_name)
  where is_published = true;

-- 3. Import jobs table
create table if not exists public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  source_type text not null
    check (source_type in ('PDF', 'CSV', 'EXCEL')),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  total_records integer not null default 0,
  successful_records integer not null default 0,
  failed_records integer not null default 0,
  review_records integer not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  summary jsonb not null default '{}'::jsonb
);

-- 4. Import row issues table
create table if not exists public.import_row_issues (
  id uuid primary key default gen_random_uuid(),
  import_job_id uuid not null references public.import_jobs(id) on delete cascade,
  row_identifier text,
  alumni_id uuid references public.alumni(id) on delete set null,
  issue_type text not null
    check (issue_type in ('ERROR', 'WARNING')),
  field_name text,
  message text not null,
  raw_value text,
  created_at timestamptz not null default now()
);

-- Explicit FK indexes (Postgres does not auto-index foreign keys)
create index if not exists import_row_issues_job_id_idx
  on public.import_row_issues (import_job_id);

create index if not exists import_row_issues_alumni_id_idx
  on public.import_row_issues (alumni_id)
  where alumni_id is not null;

-- 5. Enable Row Level Security (no anon/authenticated policies on base tables)
alter table public.alumni enable row level security;
alter table public.import_jobs enable row level security;
alter table public.import_row_issues enable row level security;

revoke all on public.alumni from anon, authenticated;
revoke all on public.import_jobs from anon, authenticated;
revoke all on public.import_row_issues from anon, authenticated;

-- 6. Public read-only view (includes phone, classmates, and photo_path;
--    excludes internal audit fields like raw_data and source_identifier)
create or replace view public.alumni_directory as
select
  id,
  full_name,
  passing_year,
  classmates,
  occupation,
  organization,
  location,
  qualification,
  achievements,
  school_memories,
  phone,
  photo_path,
  created_at,
  updated_at
from public.alumni
where is_published = true;

grant select on public.alumni_directory to anon, authenticated;

-- 7. Supabase Storage bucket for alumni photographs (public read-only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'alumni-photos',
  'alumni-photos',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read alumni photos" on storage.objects;
create policy "Public read alumni photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'alumni-photos');
