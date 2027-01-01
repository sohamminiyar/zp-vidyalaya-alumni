import { useState } from 'react'
import { getAlumniPhotoUrl } from '@/services/alumni.service'
import { cn } from '@/lib/utils'

interface AlumniPhotoProps {
  photoPath: string | null
  fullName: string
  className?: string
  priority?: boolean
  variant?: 'portrait' | 'avatar'
}

export function AlumniPhoto({
  photoPath,
  fullName,
  className,
  priority = false,
  variant = 'portrait',
}: AlumniPhotoProps) {
  const [failed, setFailed] = useState(false)
  const resolvedUrl = !failed ? getAlumniPhotoUrl(photoPath) : null
  const src = resolvedUrl ?? '/default-avatar.svg'

  return (
    <div
      className={cn(
        'overflow-hidden bg-[#ECEBE6]',
        variant === 'avatar'
          ? 'h-14 w-14 shrink-0 rounded-full ring-2 ring-line/70'
          : 'aspect-[4/5] w-full',
        className,
      )}
    >
      <img
        src={src}
        alt={resolvedUrl ? `${fullName} portrait` : `Default avatar for ${fullName}`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-top"
      />
    </div>
  )
}
