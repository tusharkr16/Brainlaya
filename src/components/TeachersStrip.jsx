import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { useMentors } from '../api/users'
import Avatar from './Avatar'

export function TeacherCard({ t }) {
  return (
    <Link to={`/users/${t.id}`} className="flex h-full flex-col rounded-2xl border border-surface-dim bg-surface-container-lowest p-5 transition-shadow hover:shadow-[var(--shadow-card-md)]">
      <div className="flex items-center gap-4">
        <Avatar src={t.avatar} name={t.name} size={64} />
        <div className="min-w-0">
          <p className="truncate text-base font-medium text-on-surface">{t.name}</p>
          {t.location && (
            <p className="mt-0.5 flex items-center gap-1 text-sm text-outline">
              <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
              {t.location}
            </p>
          )}
        </div>
      </div>
      <p className="mt-4 line-clamp-2 text-[15px] leading-[1.5] text-on-surface-variant">{t.headline}</p>
      <div className="mt-auto flex items-end justify-between gap-2 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {t.subjects?.slice(0, 3).map((s) => (
            <span key={s} className="rounded-md bg-surface-container-low px-2 py-0.5 text-xs text-on-surface-variant">{s}</span>
          ))}
        </div>
        {t.sessionRate != null && <span className="shrink-0 font-mono text-xs text-on-surface tabular-nums">${t.sessionRate}/hr</span>}
      </div>
    </Link>
  )
}

function TeachersStrip() {
  const { data } = useMentors({ limit: 8 })
  const teachers = data?.data || []
  if (teachers.length === 0) return null

  return (
    <section className="border-t border-surface-dim bg-surface-container-low px-16 py-24 max-lg:px-6 max-lg:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface max-lg:text-[32px]">Meet the teachers</h2>
          <Link to="/mentors" className="inline-flex items-center gap-2 text-[15px] font-medium text-primary hover:underline">
            All teachers <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-4 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {teachers.map((t) => (
            <li key={t.id}><TeacherCard t={t} /></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default TeachersStrip
