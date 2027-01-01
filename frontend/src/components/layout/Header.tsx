import { Link, NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'text-sm font-medium transition-colors',
    isActive ? 'text-primary' : 'text-muted hover:text-primary',
  )

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-primary">
          <img src="/logo.svg" alt="ZP Vidyalaya" className="h-8 w-8" />
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight sm:text-base">
              ZP Vidyalaya
            </span>
            <span className="block text-[11px] text-muted">
              Alumni Directory
            </span>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-6">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/alumni" className={navLinkClass}>
            Alumni
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
