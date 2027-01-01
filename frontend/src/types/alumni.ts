/**
 * Public read-only record returned by the `public.alumni_directory` SQL view.
 * All listed fields are intentionally public (including phone and classmates).
 */
export interface AlumniDirectoryEntry {
  id: string
  full_name: string
  passing_year: number | null
  classmates: string | null
  occupation: string | null
  organization: string | null
  location: string | null
  qualification: string | null
  achievements: string | null
  school_memories: string | null
  phone: string | null
  photo_path: string | null
  created_at: string
  updated_at: string
}

export type AlumniSortOption = 'name_asc' | 'year_desc' | 'year_asc' | 'newest'

export interface AlumniFilterParams {
  search?: string
  passingYear?: number
  occupation?: string
  location?: string
  sort?: AlumniSortOption
  page?: number
  pageSize?: number
}

export interface PaginatedAlumniResult {
  data: AlumniDirectoryEntry[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

export interface AlumniFilterOptions {
  years: number[]
  occupations: string[]
  locations: string[]
}
