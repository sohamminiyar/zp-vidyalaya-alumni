import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { AlertCircle, SearchX, Users, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { SetupNotice } from '@/components/common/SetupNotice'
import { EmptyState } from '@/components/common/EmptyState'
import { Pagination } from '@/components/common/Pagination'
import { SearchBar } from '@/components/search/SearchBar'
import { AlumniCard } from '@/components/alumni/AlumniCard'
import { AlumniCardSkeleton } from '@/components/alumni/AlumniCardSkeleton'
import { useDebounce } from '@/hooks/useDebounce'
import {
  getAlumniFilterOptions,
  getAlumniList,
} from '@/services/alumni.service'
import { isSupabaseConfigured } from '@/services/supabase'
import type { AlumniSortOption } from '@/types/alumni'

const PAGE_SIZE = 12

const SORT_OPTIONS: { value: AlumniSortOption; label: string }[] = [
  { value: 'name_asc', label: 'Name (A–Z)' },
  { value: 'year_desc', label: 'Batch (Newest first)' },
  { value: 'year_asc', label: 'Batch (Oldest first)' },
  { value: 'newest', label: 'Recently added' },
]

function parseSort(value: string | null): AlumniSortOption {
  if (
    value === 'year_desc' ||
    value === 'year_asc' ||
    value === 'newest' ||
    value === 'name_asc'
  ) {
    return value
  }
  return 'name_asc'
}

export function Directory() {
  const [searchParams, setSearchParams] = useSearchParams()

  const urlQuery = searchParams.get('q') ?? ''
  const urlYear = searchParams.get('year') ?? ''
  const urlOccupation = searchParams.get('occupation') ?? ''
  const urlLocation = searchParams.get('location') ?? ''
  const sort = parseSort(searchParams.get('sort'))
  const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1)

  const [searchInput, setSearchInput] = useState(urlQuery)
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery)
  const debouncedSearch = useDebounce(searchInput, 300)

  // Sync external URL query changes (e.g. clicking back/forward or header link)
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery)
    setSearchInput(urlQuery)
  }

  // Push debounced search text into URL params
  useEffect(() => {
    const trimmed = debouncedSearch.trim()
    if (trimmed === urlQuery) return

    const next = new URLSearchParams(searchParams)
    if (trimmed) next.set('q', trimmed)
    else next.delete('q')
    next.delete('page')
    setSearchParams(next, { replace: true })
  }, [debouncedSearch, urlQuery, searchParams, setSearchParams])

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setSearchParams(next)
  }

  const clearFilters = () => {
    setSearchInput('')
    setSearchParams({})
  }

  const parsedYear =
    urlYear && /^\d{4}$/.test(urlYear) ? Number.parseInt(urlYear, 10) : undefined

  const hasActiveFilters = Boolean(
    urlQuery || urlYear || urlOccupation || urlLocation || sort !== 'name_asc',
  )

  const optionsQuery = useQuery({
    queryKey: ['alumni-filter-options'],
    queryFn: getAlumniFilterOptions,
    enabled: isSupabaseConfigured,
  })

  const listQuery = useQuery({
    queryKey: [
      'alumni-list',
      {
        search: urlQuery,
        passingYear: parsedYear,
        occupation: urlOccupation,
        location: urlLocation,
        sort,
        page,
      },
    ],
    queryFn: () =>
      getAlumniList({
        search: urlQuery || undefined,
        passingYear: parsedYear,
        occupation: urlOccupation || undefined,
        location: urlLocation || undefined,
        sort,
        page,
        pageSize: PAGE_SIZE,
      }),
    enabled: isSupabaseConfigured,
  })

  const handlePageChange = (nextPage: number) => {
    updateParam('page', nextPage <= 1 ? '' : String(nextPage))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const years = optionsQuery.data?.years ?? []
  const occupations = optionsQuery.data?.occupations ?? []
  const locations = optionsQuery.data?.locations ?? []
  const result = listQuery.data

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">
          Explore Our Alumni
        </h1>
        <p className="text-sm text-muted">
          Find your classmates and reconnect. Search works in English and मराठी.
        </p>
      </div>

      {!isSupabaseConfigured && <SetupNotice />}

      {/* Search & Filters */}
      <section
        aria-label="Search and filter alumni"
        className="space-y-3 rounded-[var(--radius-card)] border border-line bg-surface p-4"
      >
        <SearchBar
          id="directory-search"
          label="Search by name, occupation, organization, or location"
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Search by name, occupation, organization, or location…"
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label
              htmlFor="filter-year"
              className="block text-xs font-medium text-muted"
            >
              Batch (Passing Year)
            </label>
            <Select
              id="filter-year"
              value={urlYear}
              onChange={(e) => updateParam('year', e.target.value)}
              disabled={!isSupabaseConfigured || years.length === 0}
            >
              <option value="">All batches</option>
              {years.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="filter-occupation"
              className="block text-xs font-medium text-muted"
            >
              Occupation
            </label>
            <Select
              id="filter-occupation"
              value={urlOccupation}
              onChange={(e) => updateParam('occupation', e.target.value)}
              disabled={!isSupabaseConfigured || occupations.length === 0}
            >
              <option value="">All occupations</option>
              {occupations.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="filter-location"
              className="block text-xs font-medium text-muted"
            >
              Location
            </label>
            <Select
              id="filter-location"
              value={urlLocation}
              onChange={(e) => updateParam('location', e.target.value)}
              disabled={!isSupabaseConfigured || locations.length === 0}
            >
              <option value="">All locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="filter-sort"
              className="block text-xs font-medium text-muted"
            >
              Sort by
            </label>
            <Select
              id="filter-sort"
              value={sort}
              onChange={(e) =>
                updateParam(
                  'sort',
                  e.target.value === 'name_asc' ? '' : e.target.value,
                )
              }
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-end pt-1">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X aria-hidden="true" className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          </div>
        )}
      </section>

      {/* Loading */}
      {isSupabaseConfigured && listQuery.isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <AlumniCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {listQuery.isError && (
        <EmptyState
          icon={AlertCircle}
          tone="error"
          title="Unable to load alumni directory"
          description={
            listQuery.error instanceof Error
              ? listQuery.error.message
              : 'Something went wrong while fetching alumni records.'
          }
          actionLabel="Try again"
          onAction={() => void listQuery.refetch()}
        />
      )}

      {/* Results */}
      {isSupabaseConfigured && !listQuery.isLoading && !listQuery.isError && result && (
        result.data.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon={SearchX}
              title="No matching alumni found"
              description="Try a different name, spelling, or clear one of the filters."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState
              icon={Users}
              title="No published alumni records yet"
              description="Once alumni data is imported and published in Supabase, profiles will appear here."
            />
          )
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-muted">
              Showing{' '}
              <strong className="font-medium text-primary">
                {result.data.length}
              </strong>{' '}
              of{' '}
              <strong className="font-medium text-primary">
                {result.count}
              </strong>{' '}
              {result.count === 1 ? 'alumnus' : 'alumni'}
            </p>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.data.map((person) => (
                <AlumniCard key={person.id} alumni={person} />
              ))}
            </div>

            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )
      )}
    </div>
  )
}
