import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { SetupNotice } from '@/components/common/SetupNotice'
import { getAlumniList } from '@/services/alumni.service'
import { isSupabaseConfigured } from '@/services/supabase'

export function Directory() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['alumni-list', { page: 1 }],
    queryFn: () => getAlumniList({ page: 1 }),
    enabled: isSupabaseConfigured,
  })

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-[26px] font-bold tracking-tight sm:text-[32px]">
          Explore Our Alumni
        </h1>
        <p className="text-sm text-muted">
          Find your classmates and reconnect.
        </p>
      </div>

      {!isSupabaseConfigured && <SetupNotice />}

      {isSupabaseConfigured && isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="space-y-3 p-4">
              <Skeleton className="h-44 w-full" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
            </Card>
          ))}
        </div>
      )}

      {isError && (
        <Card className="border-error/40 bg-error/5 p-5 text-sm text-error">
          {error instanceof Error ? error.message : 'Failed to load alumni directory.'}
        </Card>
      )}

      {isSupabaseConfigured && !isLoading && !isError && data && (
        data.data.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-base font-medium text-primary">
              No published alumni records yet
            </p>
            <p className="mt-1 text-sm text-muted">
              Once alumni data is imported and published in Supabase, profiles will appear here.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted">Showing {data.count} alumni</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.data.map((person) => (
                <Card key={person.id} className="p-4 transition-shadow hover:shadow-sm">
                  <h2 className="text-[18px] font-semibold text-primary">
                    {person.full_name}
                  </h2>
                  {person.passing_year && (
                    <p className="text-xs font-medium text-secondary">
                      Batch {person.passing_year}
                    </p>
                  )}
                  {person.occupation && (
                    <p className="mt-2 text-sm text-ink">{person.occupation}</p>
                  )}
                  {person.location && (
                    <p className="text-xs text-muted">{person.location}</p>
                  )}
                  <Link
                    to={`/alumni/${person.id}`}
                    className="mt-3 inline-block text-sm font-medium text-secondary hover:underline"
                  >
                    View Profile
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  )
}
