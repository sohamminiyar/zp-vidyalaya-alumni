import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap, MapPin, Phone } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlumniPhoto } from '@/components/alumni/AlumniPhoto'
import { WhatsAppLink } from '@/components/common/WhatsAppLink'
import { getTelHref, splitPhoneNumbers } from '@/utils/phone'
import type { AlumniDirectoryEntry } from '@/types/alumni'

interface AlumniCardProps {
  alumni: AlumniDirectoryEntry
}

export function AlumniCard({ alumni }: AlumniCardProps) {
  const phoneNumbers = alumni.phone ? splitPhoneNumbers(alumni.phone) : []
  const primaryPhone = phoneNumbers[0] ?? null
  const hasDetails = Boolean(
    alumni.location || alumni.phone || alumni.qualification,
  )

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-md">
      {/* Accent top bar */}
      <div className="h-1 w-full bg-gradient-to-r from-primary via-secondary to-accent opacity-80" />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Top row: avatar + name & occupation + batch pill */}
        <div className="flex items-start gap-3.5">
          <Link
            to={`/alumni/${alumni.id}`}
            aria-label={`View profile of ${alumni.full_name}`}
            className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40"
          >
            <AlumniPhoto
              variant="avatar"
              photoPath={alumni.photo_path}
              fullName={alumni.full_name}
            />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[17px] font-semibold leading-snug text-primary">
                <Link
                  to={`/alumni/${alumni.id}`}
                  className="line-clamp-2 hover:text-secondary hover:underline"
                >
                  {alumni.full_name}
                </Link>
              </h3>
              {alumni.passing_year !== null && (
                <Badge variant="accent" className="shrink-0 font-semibold">
                  {alumni.passing_year}
                </Badge>
              )}
            </div>

            {alumni.occupation && (
              <p className="mt-1 line-clamp-2 text-[13px] font-medium text-secondary">
                {alumni.occupation}
              </p>
            )}
            {alumni.organization && (
              <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                {alumni.organization}
              </p>
            )}
          </div>
        </div>

        {/* Details below: location, contact, qualification */}
        {hasDetails && (
          <dl className="mt-4 space-y-2 border-t border-line/80 pt-3.5 text-[13px]">
            {alumni.location && (
              <div className="flex items-start gap-2 text-ink">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                />
                <dd className="line-clamp-1">{alumni.location}</dd>
              </div>
            )}

            {primaryPhone && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Phone
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-accent"
                  />
                  <dd className="truncate">
                    <a
                      href={getTelHref(primaryPhone)}
                      className="font-medium text-primary hover:text-secondary hover:underline"
                    >
                      {alumni.phone}
                    </a>
                  </dd>
                </div>
                <WhatsAppLink phone={primaryPhone} fullName={alumni.full_name} />
              </div>
            )}

            {alumni.qualification && (
              <div className="flex items-start gap-2 text-muted">
                <GraduationCap
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted"
                />
                <dd className="line-clamp-1">{alumni.qualification}</dd>
              </div>
            )}
          </dl>
        )}

        {/* Footer link */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-end border-t border-line/60 pt-3">
            <Link
              to={`/alumni/${alumni.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-secondary transition-colors hover:text-primary"
            >
              View Profile
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </Card>
  )
}
