import { Database } from 'lucide-react'

export function SetupNotice() {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-[var(--radius-card)] border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-ink"
    >
      <Database className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <div className="space-y-1">
        <p className="font-medium text-primary">Supabase is not connected yet</p>
        <p className="text-muted">
          Create your Supabase project, run{' '}
          <code className="rounded bg-surface px-1 py-0.5 text-xs text-primary">
            supabase/migrations/001_initial_schema.sql
          </code>
          , and add{' '}
          <code className="rounded bg-surface px-1 py-0.5 text-xs text-primary">
            VITE_SUPABASE_URL
          </code>{' '}
          and{' '}
          <code className="rounded bg-surface px-1 py-0.5 text-xs text-primary">
            VITE_SUPABASE_ANON_KEY
          </code>{' '}
          to <code className="rounded bg-surface px-1 py-0.5 text-xs text-primary">frontend/.env</code>.
        </p>
      </div>
    </div>
  )
}
