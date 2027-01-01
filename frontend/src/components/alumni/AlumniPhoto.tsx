import { useState } from 'react'
import { getAlumniPhotoUrl } from '@/services/alumni.service'
import { cn } from '@/lib/utils'

interface AlumniPhotoProps {
  photoPath: string | null
  fullName: string
  className?: string
  priority?: boolean
}

export function AlumniPhoto({
  photoPath,
  fullName,
  className,
  priority = false,
}: AlumniPhotoProps) {
  const [failed, setFailed] = useState(false)
  const resolvedUrl = !failed ? getAlumniPhotoUrl(photoPath) : null
  const src = resolvedUrl ?? '/default-avatar.svg'

  return (
    <div
      className={cn(
        'aspect-[4/5] w-full overflow-hidden bg-[#ECEBE6]',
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
