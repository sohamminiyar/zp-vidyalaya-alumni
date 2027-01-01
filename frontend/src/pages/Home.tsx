import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SetupNotice } from '@/components/common/SetupNotice'
import { SearchBar } from '@/components/search/SearchBar'
import { AlumniCard } from '@/components/alumni/AlumniCard'
import { AlumniCardSkeleton } from '@/components/alumni/AlumniCardSkeleton'
import {
  getAlumniFilterOptions,
  getFeaturedAlumni,
  getPublishedAlumniCount,
} from '@/services/alumni.service'
import { isSupabaseConfigured } from '@/services/supabase'

export function Home() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const countQuery = useQuery({
    queryKey: ['alumni-count'],
    queryFn: getPublishedAlumniCount,
    enabled: isSupabaseConfigured,
  })

  const featuredQuery = useQuery({
    queryKey: ['alumni-featured'],
    queryFn: () => getFeaturedAlumni(3),
    enabled: isSupabaseConfigured,
  })

  const optionsQuery = useQuery({
    queryKey: ['alumni-filter-options'],
    queryFn: getAlumniFilterOptions,
    enabled: isSupabaseConfigured,
  })

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    navigate(trimmed ? `/alumni?q=${encodeURIComponent(trimmed)}` : '/alumni')
  }

  const featured = featuredQuery.data ?? []
  const years = optionsQuery.data?.years ?? []

  return (
    <div className="space-y-14 pb-6">
      {/* Hero */}
      <section className="mx-auto max-w-2xl pt-6 text-center sm:pt-12">
        <Badge variant="accent" className="mb-4">
          ZP Vidyalaya Alumni Meetup
        </Badge>
        <h1 className="text-[32px] font-bold tracking-tight sm:text-[40px]">
          Celebrating Our Alumni
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted">
          One School. Countless Memories. A community connected through time.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/alumni"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-primary px-6 text-base font-medium text-white transition-colors hover:bg-primary/90"
          >
            Explore Alumni
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        {isSupabaseConfigured && (
          <div className="mt-6 inline-flex items-center gap-2 text-sm text-muted">
            <Users aria-hidden="true" className="h-4 w-4 text-secondary" />
            {countQuery.isLoading ? (
              <span>Loading directory count…</span>
            ) : countQuery.isError ? (
              <span className="text-error">Unable to load alumni count</span>
            ) : (
              <span>
                <strong className="font-semibold text-primary">
                  {countQuery.data ?? 0}
                </strong>{' '}
                {countQuery.data === 1 ? 'Alumnus' : 'Alumni'} Connected
              </span>
            )}
          </div>
        )}
      </section>

      {!isSupabaseConfigured && <SetupNotice />}

      {/* Quick search */}
      <section className="mx-auto max-w-xl">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <SearchBar
            id="home-alumni-search"
            label="Search alumni by name, occupation, or location"
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search classmates in English or मराठी…"
            className="flex-1"
          />
          <Button type="submit" size="lg" variant="secondary">
            Search
          </Button>
        </form>
      </section>

      {/* Featured Alumni */}
      {isSupabaseConfigured && (featuredQuery.isLoading || featured.length > 0) && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
            <div>
              <h2 className="text-[22px] font-semibold tracking-tight sm:text-[26px]">
                Featured Alumni
              </h2>
              <p className="text-sm text-muted">
                Discover journeys and memories from our school community.
              </p>
            </div>
            <Link
              to="/alumni"
              className="shrink-0 text-sm font-medium text-secondary hover:text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredQuery.isLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <AlumniCardSkeleton key={i} />
                ))
              : featured.map((person) => (
                  <AlumniCard key={person.id} alumni={person} />
                ))}
          </div>
        </section>
      )}

      {/* Explore by Batch */}
      {isSupabaseConfigured && years.length > 0 && (
        <section className="space-y-4">
          <div className="text-center">
            <h2 className="text-[22px] font-semibold tracking-tight sm:text-[26px]">
              Explore by Batch
            </h2>
            <p className="mt-1 text-sm text-muted">
              Jump straight to a passing year to find your classmates.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {years.slice(0, 16).map((year) => (
              <Link
                key={year}
                to={`/alumni?year=${year}`}
                className="rounded-[var(--radius-button)] border border-line bg-surface px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-secondary hover:text-secondary"
              >
                {year}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Clean empty state when DB is connected but no alumni published yet */}
      {isSupabaseConfigured &&
        !countQuery.isLoading &&
        !countQuery.isError &&
        countQuery.data === 0 && (
          <Card className="mx-auto max-w-xl p-6 text-center">
            <p className="text-sm font-medium text-primary">
              The directory is ready for alumni data
            </p>
            <p className="mt-1 text-sm text-muted">
              Once alumni records are imported and published, featured profiles
              and batch filters will appear here automatically.
            </p>
          </Card>
        )}
    </div>
  )
}
