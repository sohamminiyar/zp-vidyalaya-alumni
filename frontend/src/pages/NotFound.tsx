import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'

export function NotFound() {
  return (
    <Card className="mx-auto max-w-md space-y-3 p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">
        404
      </p>
      <h1 className="text-2xl font-bold text-primary">Page not found</h1>
      <p className="text-sm text-muted">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-2 inline-flex h-10 items-center justify-center rounded-[var(--radius-button)] bg-primary px-4 text-sm font-medium text-white hover:bg-primary/90"
      >
        Back to Home
      </Link>
    </Card>
  )
}
