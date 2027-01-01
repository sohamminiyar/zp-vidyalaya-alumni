import { Link } from 'react-router-dom'
import { ArrowRight, Briefcase, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlumniPhoto } from '@/components/alumni/AlumniPhoto'
import type { AlumniDirectoryEntry } from '@/types/alumni'

interface AlumniCardProps {
  alumni: AlumniDirectoryEntry
}

export function AlumniCard({ alumni }: AlumniCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md">
      <Link
        to={`/alumni/${alumni.id}`}
        className="block overflow-hidden focus-visible:outline-none"
        aria-label={`View profile of ${alumni.full_name}`}
      >
        <AlumniPhoto
          photoPath={alumni.photo_path}
          fullName={alumni.full_name}
          className="border-b border-line"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[18px] font-semibold leading-snug text-primary">
            <Link
              to={`/alumni/${alumni.id}`}
              className="hover:text-secondary hover:underline"
            >
              {alumni.full_name}
            </Link>
          </h3>
          {alumni.passing_year !== null && (
            <Badge variant="secondary" className="shrink-0">
              {alumni.passing_year}
            </Badge>
          )}
        </div>

        {(alumni.occupation || alumni.location) && (
          <div className="mt-2.5 space-y-1 text-[13px] text-muted">
            {alumni.occupation && (
              <p className="flex items-start gap-1.5 text-ink">
                <Briefcase
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
                />
                <span className="line-clamp-2">{alumni.occupation}</span>
              </p>
            )}
            {alumni.location && (
              <p className="flex items-start gap-1.5">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
                />
                <span className="line-clamp-1">{alumni.location}</span>
              </p>
            )}
          </div>
        )}

        <div className="mt-auto pt-4">
          <Link
            to={`/alumni/${alumni.id}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-secondary transition-colors hover:text-primary"
          >
            View Profile
            <ArrowRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </Card>
  )
}
