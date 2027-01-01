import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { SetupNotice } from '@/components/common/SetupNotice'
import { getPublishedAlumniCount } from '@/services/alumni.service'
import { isSupabaseConfigured } from '@/services/supabase'

export function Home() {
  const { data: count, isLoading, isError, error } = useQuery({
    queryKey: ['alumni-count'],
    queryFn: getPublishedAlumniCount,
    enabled: isSupabaseConfigured,
  })

  return (
    <div className="space-y-8">
      <section className="mx-auto max-w-2xl py-10 text-center sm:py-14">
        <Badge variant="accent" className="mb-4">
          ZP Vidyalaya Alumni Meetup
        </Badge>
        <h1 className="text-[32px] font-bold tracking-tight sm:text-[36px]">
          Celebrating Our Alumni
        </h1>
        <p className="mt-3 text-base text-muted">
          One School. Countless Memories. A community connected through time.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/alumni"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-primary px-6 text-base font-medium text-white transition-colors hover:bg-primary/90"
          >
            Explore Alumni
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {!isSupabaseConfigured && <SetupNotice />}

      <Card className="mx-auto flex max-w-md items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10 text-secondary">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Published Alumni
            </p>
            <p className="text-xl font-semibold text-primary">
              {!isSupabaseConfigured
                ? '—'
                : isLoading
                  ? 'Loading…'
                  : isError
                    ? 'Error'
                    : count}
            </p>
          </div>
        </div>
        <Badge
          variant={
            !isSupabaseConfigured
              ? 'outline'
              : isError
                ? 'error'
                : 'success'
          }
        >
          {!isSupabaseConfigured
            ? 'Pending DB'
            : isError
              ? 'DB Error'
              : 'Connected'}
        </Badge>
      </Card>

      {isError && (
        <p className="text-center text-sm text-error">
          {error instanceof Error ? error.message : 'Unable to reach Supabase.'}
        </p>
      )}
    </div>
  )
}
