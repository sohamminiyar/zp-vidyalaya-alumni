import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  tone?: 'default' | 'error'
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  tone = 'default',
}: EmptyStateProps) {
  return (
    <Card
      className={
        tone === 'error'
          ? 'mx-auto flex max-w-lg flex-col items-center gap-3 border-error/40 bg-error/5 p-8 text-center'
          : 'mx-auto flex max-w-lg flex-col items-center gap-3 p-8 text-center'
      }
    >
      {Icon && (
        <div
          className={
            tone === 'error'
              ? 'flex h-11 w-11 items-center justify-center rounded-full bg-error/10 text-error'
              : 'flex h-11 w-11 items-center justify-center rounded-full bg-secondary/10 text-secondary'
          }
        >
          <Icon aria-hidden="true" className="h-5 w-5" />
        </div>
      )}
      <div className="space-y-1">
        <h2
          className={
            tone === 'error'
              ? 'text-base font-semibold text-error'
              : 'text-base font-semibold text-primary'
          }
        >
          {title}
        </h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button
          variant={tone === 'error' ? 'outline' : 'secondary'}
          size="sm"
          onClick={onAction}
          className="mt-1"
        >
          {actionLabel}
        </Button>
      )}
    </Card>
  )
}
