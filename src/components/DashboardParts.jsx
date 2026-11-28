import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

export function Panel({ title, link, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-surface-dim bg-surface-container-lowest p-6 ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-medium text-on-surface">{title}</h2>
        {link && (
          <Link to={link.to} className="flex items-center gap-1 text-sm text-on-surface-variant transition-colors hover:text-on-surface">
            {link.label}
            <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

export function Stat({ label, value }) {
  return (
    <div className="px-6 py-5">
      <p className="text-sm text-on-surface-variant">{label}</p>
      <p className="mt-2 text-[32px] leading-none font-medium text-on-surface tabular-nums">{value}</p>
    </div>
  )
}

export function StatRow({ children }) {
  const cols = { 3: 'grid-cols-3', 4: 'grid-cols-4' }[children.length] || 'grid-cols-4'
  return (
    <div className={`mb-6 grid ${cols} divide-x divide-surface-dim rounded-2xl border border-surface-dim bg-surface-container-lowest max-md:grid-cols-2 max-md:divide-x-0`}>
      {children}
    </div>
  )
}

export function PageHeader({ title, sub, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[36px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface">{title}</h1>
        {sub && <p className="mt-2 text-[15px] text-on-surface-variant">{sub}</p>}
      </div>
      {children && <div className="flex gap-2">{children}</div>}
    </div>
  )
}

export const btnQuiet =
  'inline-flex h-9 items-center gap-2 rounded-lg border border-surface-dim px-4 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low'
export const btnPrimary =
  'inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover'

export function StatusLabel({ meta }) {
  return <span className={`inline-flex h-6 items-center rounded-md px-2 text-xs font-medium ${meta.className}`}>{meta.label}</span>
}
