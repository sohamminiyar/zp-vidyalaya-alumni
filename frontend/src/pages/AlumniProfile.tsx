import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { SetupNotice } from '@/components/common/SetupNotice'
import { getAlumniById } from '@/services/alumni.service'
import { isSupabaseConfigured } from '@/services/supabase'

export function AlumniProfile() {
  const { id } = useParams<{ id: string }>()

  const { data: person, isLoading, isError, error } = useQuery({
    queryKey: ['alumni-profile', id],
    queryFn: () => getAlumniById(id!),
    enabled: isSupabaseConfigured && Boolean(id),
  })

  return (
    <div className="space-y-6">
      <Link
        to="/alumni"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Directory
      </Link>

      {!isSupabaseConfigured && <SetupNotice />}

      {isSupabaseConfigured && isLoading && (
        <Card className="space-y-4 p-6">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-24 w-full" />
        </Card>
      )}

      {isError && (
        <Card className="border-error/40 bg-error/5 p-5 text-sm text-error">
          {error instanceof Error ? error.message : 'Unable to load profile.'}
        </Card>
      )}

      {isSupabaseConfigured && !isLoading && !isError && !person && (
        <Card className="p-8 text-center">
          <p className="text-base font-medium text-primary">Profile not found</p>
          <p className="mt-1 text-sm text-muted">
            This alumni profile does not exist or is not published.
          </p>
        </Card>
      )}

      {person && (
        <Card className="space-y-4 p-6">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight sm:text-[32px]">
              {person.full_name}
            </h1>
            {person.passing_year && (
              <p className="text-sm font-medium text-secondary">
                Batch {person.passing_year}
              </p>
            )}
          </div>
          {person.occupation && (
            <p className="text-sm text-ink">
              <span className="font-medium text-primary">Occupation:</span>{' '}
              {person.occupation}
            </p>
          )}
          {person.phone && (
            <p className="text-sm text-ink">
              <span className="font-medium text-primary">Phone:</span>{' '}
              {person.phone}
            </p>
          )}
        </Card>
      )}
    </div>
  )
}
