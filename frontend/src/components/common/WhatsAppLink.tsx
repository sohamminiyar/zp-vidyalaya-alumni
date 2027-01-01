import { getWhatsAppHref } from '@/utils/phone'
import { cn } from '@/lib/utils'

interface WhatsAppLinkProps {
  phone: string
  fullName: string
  showLabel?: boolean
  className?: string
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm5.78 14.07c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.12.1-1.81-.11-.42-.13-.96-.31-1.64-.6-2.89-1.25-4.78-4.16-4.92-4.35-.14-.2-1.17-1.56-1.17-2.97s.74-2.1 1-2.39c.26-.29.57-.36.76-.36h.55c.18 0 .42-.07.65.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.3-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.14.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
    </svg>
  )
}

export function WhatsAppLink({
  phone,
  fullName,
  showLabel = false,
  className,
}: WhatsAppLinkProps) {
  const href = getWhatsAppHref(phone)
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Message ${fullName} on WhatsApp`}
      title={`Chat with ${fullName} on WhatsApp`}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#25D366]/12 text-[#168A44] transition-colors hover:bg-[#25D366] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/50',
        showLabel ? 'px-3 py-1 text-xs font-semibold' : 'h-7 w-7',
        className,
      )}
    >
      <WhatsAppIcon className="h-4 w-4" />
      {showLabel && <span>WhatsApp</span>}
    </a>
  )
}
