import {
  ALUMNI_DIRECTORY_VIEW,
  ALUMNI_PHOTOS_BUCKET,
  supabase,
} from '@/services/supabase'
import type {
  AlumniDirectoryEntry,
  AlumniFilterOptions,
  AlumniFilterParams,
  PaginatedAlumniResult,
} from '@/types/alumni'

const DEFAULT_PAGE_SIZE = 12

function requireClient() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env.',
    )
  }
  return supabase
}

/**
 * Strips PostgREST filter-syntax characters from user search terms so
 * `.or()` filters cannot break on punctuation in English or Marathi input.
 */
function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[,()%*\\]/g, ' ').replace(/\s+/g, ' ').trim()
}

export function getAlumniPhotoUrl(photoPath: string | null): string | null {
  if (!photoPath || !supabase) return null
  const { data } = supabase.storage
    .from(ALUMNI_PHOTOS_BUCKET)
    .getPublicUrl(photoPath)
  return data.publicUrl
}

export async function getPublishedAlumniCount(): Promise<number> {
  const client = requireClient()
  const { count, error } = await client
    .from(ALUMNI_DIRECTORY_VIEW)
    .select('id', { count: 'exact', head: true })

  if (error) throw new Error(error.message)
  return count ?? 0
}

export async function getFeaturedAlumni(
  limit = 3,
): Promise<AlumniDirectoryEntry[]> {
  const client = requireClient()
  const { data, error } = await client
    .from(ALUMNI_DIRECTORY_VIEW)
    .select('*')
    .order('photo_path', { ascending: false, nullsFirst: false })
    .order('passing_year', { ascending: true, nullsFirst: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as AlumniDirectoryEntry[]
}

export async function getAlumniList(
  params: AlumniFilterParams = {},
): Promise<PaginatedAlumniResult> {
  const client = requireClient()
  const page = Math.max(1, params.page ?? 1)
  const pageSize = Math.max(1, Math.min(48, params.pageSize ?? DEFAULT_PAGE_SIZE))
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = client
    .from(ALUMNI_DIRECTORY_VIEW)
    .select('*', { count: 'exact' })

  if (params.search) {
    const term = sanitizeSearchTerm(params.search)
    if (term.length > 0) {
      const pattern = `%${term}%`
      query = query.or(
        `full_name.ilike.${pattern},occupation.ilike.${pattern},organization.ilike.${pattern},location.ilike.${pattern}`,
      )
    }
  }

  if (params.passingYear !== undefined) {
    query = query.eq('passing_year', params.passingYear)
  }

  if (params.occupation) {
    query = query.eq('occupation', params.occupation)
  }

  if (params.location) {
    query = query.eq('location', params.location)
  }

  switch (params.sort ?? 'name_asc') {
    case 'year_desc':
      query = query
        .order('passing_year', { ascending: false, nullsFirst: false })
        .order('full_name', { ascending: true })
      break
    case 'year_asc':
      query = query
        .order('passing_year', { ascending: true, nullsFirst: false })
        .order('full_name', { ascending: true })
      break
    case 'newest':
      query = query.order('created_at', { ascending: false })
      break
    case 'name_asc':
    default:
      query = query.order('full_name', { ascending: true })
      break
  }

  const { data, count, error } = await query.range(from, to)
  if (error) throw new Error(error.message)

  const total = count ?? 0
  return {
    data: (data ?? []) as AlumniDirectoryEntry[],
    count: total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export async function getAlumniById(
  id: string,
): Promise<AlumniDirectoryEntry | null> {
  const client = requireClient()
  const { data, error } = await client
    .from(ALUMNI_DIRECTORY_VIEW)
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as AlumniDirectoryEntry | null) ?? null
}

export async function getAlumniFilterOptions(): Promise<AlumniFilterOptions> {
  const client = requireClient()
  const { data, error } = await client
    .from(ALUMNI_DIRECTORY_VIEW)
    .select('passing_year, occupation, location')

  if (error) throw new Error(error.message)

  const years = new Set<number>()
  const occupations = new Set<string>()
  const locations = new Set<string>()

  for (const row of data ?? []) {
    if (typeof row.passing_year === 'number') years.add(row.passing_year)
    if (typeof row.occupation === 'string' && row.occupation.trim()) {
      occupations.add(row.occupation.trim())
    }
    if (typeof row.location === 'string' && row.location.trim()) {
      locations.add(row.location.trim())
    }
  }

  return {
    years: Array.from(years).sort((a, b) => b - a),
    occupations: Array.from(occupations).sort((a, b) => a.localeCompare(b)),
    locations: Array.from(locations).sort((a, b) => a.localeCompare(b)),
  }
}
