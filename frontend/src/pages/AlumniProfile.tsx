import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  GraduationCap,
  Heart,
  MapPin,
  Phone,
  UserX,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { SetupNotice } from '@/components/common/SetupNotice'
import { EmptyState } from '@/components/common/EmptyState'
import { AlumniPhoto } from '@/components/alumni/AlumniPhoto'
import { WhatsAppLink } from '@/components/common/WhatsAppLink'
import { getTelHref, splitPhoneNumbers } from '@/utils/phone'
import { getAlumniById } from '@/services/alumni.service'
import { isSupabaseConfigured } from '@/services/supabase'

export function AlumniProfile() {
  const { id } = useParams<{ id: string }>()

  const { data: person, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['alumni-profile', id],
    queryFn: () => getAlumniById(id!),
    enabled: isSupabaseConfigured && Boolean(id),
  })

  const hasDetailSections = Boolean(
    person &&
      (person.qualification ||
        person.classmates ||
        person.achievements ||
        person.school_memories),
  )

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/alumni"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to Directory
      </Link>

      {!isSupabaseConfigured && <SetupNotice />}

      {isSupabaseConfigured && isLoading && (
        <Card className="overflow-hidden p-6">
          <div className="grid gap-6 md:grid-cols-[260px_1fr]">
            <Skeleton className="aspect-[4/5] w-full" />
            <div className="space-y-3 py-2">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="mt-4 h-4 w-1/2" />
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        </Card>
      )}

      {isError && (
        <EmptyState
          icon={AlertCircle}
          tone="error"
          title="Unable to load profile"
          description={
            error instanceof Error
              ? error.message
              : 'Something went wrong while fetching this alumni profile.'
          }
          actionLabel="Try again"
          onAction={() => void refetch()}
        />
      )}

      {isSupabaseConfigured && !isLoading && !isError && !person && (
        <EmptyState
          icon={UserX}
          title="Profile not found"
          description="This alumni profile does not exist or is not published."
        />
      )}

      {person && (
        <Card className="overflow-hidden">
          {/* Header / Primary Info */}
          <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[260px_1fr] md:gap-8">
            <AlumniPhoto
              photoPath={person.photo_path}
              fullName={person.full_name}
              priority
              className="mx-auto max-w-[280px] rounded-[var(--radius-card)] border border-line md:mx-0 md:max-w-none"
            />

            <div className="flex flex-col justify-center space-y-5">
              <div className="space-y-2">
                {person.passing_year !== null && (
                  <Badge variant="accent">Batch of {person.passing_year}</Badge>
                )}
                <h1 className="text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">
                  {person.full_name}
                </h1>
              </div>

              {(person.occupation ||
                person.organization ||
                person.location ||
                person.phone) && (
                <dl className="space-y-3 border-t border-line pt-4 text-sm sm:text-[15px]">
                  {person.occupation && (
                    <div className="flex items-start gap-2.5">
                      <Briefcase
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                      />
                      <div>
                        <dt className="sr-only">Occupation</dt>
                        <dd className="font-medium text-ink">
                          {person.occupation}
                        </dd>
                      </div>
                    </div>
                  )}
                  {person.organization && (
                    <div className="flex items-start gap-2.5">
                      <Building2
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                      />
                      <div>
                        <dt className="sr-only">Organization</dt>
                        <dd className="text-ink">{person.organization}</dd>
                      </div>
                    </div>
                  )}
                  {person.location && (
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                      />
                      <div>
                        <dt className="sr-only">Location</dt>
                        <dd className="text-muted">{person.location}</dd>
                      </div>
                    </div>
                  )}
                  {person.phone && (
                    <div className="flex items-start gap-2.5">
                      <Phone
                        aria-hidden="true"
                        className="mt-1 h-4 w-4 shrink-0 text-secondary"
                      />
                      <div className="space-y-1.5">
                        <dt className="sr-only">Phone</dt>
                        {splitPhoneNumbers(person.phone).map((num) => (
                          <dd
                            key={num}
                            className="flex flex-wrap items-center gap-2.5"
                          >
                            <a
                              href={getTelHref(num)}
                              className="font-medium text-secondary hover:text-primary hover:underline"
                            >
                              {num}
                            </a>
                            <WhatsAppLink
                              phone={num}
                              fullName={person.full_name}
                              showLabel
                            />
                          </dd>
                        ))}
                      </div>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </div>

          {/* Detailed Sections (grouped logically inside one card) */}
          {hasDetailSections && (
            <div className="divide-y divide-line border-t border-line bg-background/40 px-6 sm:px-8">
              {person.qualification && (
                <section className="space-y-1.5 py-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-primary">
                    <GraduationCap
                      aria-hidden="true"
                      className="h-4 w-4 text-accent"
                    />
                    Educational Qualification
                  </h2>
                  <p className="whitespace-pre-line text-[15px] leading-7 text-ink">
                    {person.qualification}
                  </p>
                </section>
              )}

              {person.classmates && (
                <section className="space-y-1.5 py-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-primary">
                    <Users aria-hidden="true" className="h-4 w-4 text-accent" />
                    Classmates & Friends
                  </h2>
                  <p className="whitespace-pre-line text-[15px] leading-7 text-ink">
                    {person.classmates}
                  </p>
                </section>
              )}

              {person.achievements && (
                <section className="space-y-1.5 py-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-primary">
                    <Award aria-hidden="true" className="h-4 w-4 text-accent" />
                    Achievements
                  </h2>
                  <p className="whitespace-pre-line text-[15px] leading-7 text-ink">
                    {person.achievements}
                  </p>
                </section>
              )}

              {person.school_memories && (
                <section className="space-y-1.5 py-6">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-primary">
                    <Heart aria-hidden="true" className="h-4 w-4 text-accent" />
                    School Memories
                  </h2>
                  <p className="whitespace-pre-line text-[15px] leading-7 text-ink">
                    {person.school_memories}
                  </p>
                </section>
              )}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
