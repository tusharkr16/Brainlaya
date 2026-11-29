import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { useMentors } from '../api/users'
import { ErrorState, EmptyState, LoadingState } from '../components/StateViews'
import { TeacherCard } from '../components/TeachersStrip'

function Mentors() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const { data, isPending, isError, error, refetch } = useMentors({ page, limit: 12, q })
  const mentors = data?.data || []
  const meta = data?.meta

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-ink px-16 pt-16 pb-20 max-lg:px-6 max-lg:pt-10 max-lg:pb-14">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-[48px] leading-[1.1] font-normal tracking-[-0.02em] text-white max-lg:text-[34px]">Teachers</h1>
          <p className="mt-3 max-w-xl text-lg text-on-ink-variant">
            {meta ? `${meta.total} teachers` : 'Teachers'} running live classes in maths, science, technology, design and music. Read their background before you enroll.
          </p>
          <label className="mt-8 flex h-12 max-w-xl items-center gap-3 rounded-xl bg-white px-4 focus-within:ring-2 focus-within:ring-saffron">
            <Search size={18} strokeWidth={1.5} className="text-outline" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search by name or subject"
              value={q}
              onChange={(e) => {
                setPage(1)
                setQ(e.target.value)
              }}
              className="flex-1 bg-transparent text-[15px] text-on-surface outline-none placeholder:text-outline"
            />
            {q && (
              <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-outline hover:text-on-surface">
                <X size={16} strokeWidth={1.5} />
              </button>
            )}
          </label>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-16 py-12 max-lg:px-6">
        {isPending && <LoadingState />}
        {isError && <ErrorState message={error.message} onRetry={refetch} />}
        {!isPending && !isError && mentors.length === 0 && <EmptyState title="No teachers match" description="Try another name or subject" />}
        <ul className="grid grid-cols-4 gap-6 max-xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {mentors.map((t) => (
            <li key={t.id}><TeacherCard t={t} /></li>
          ))}
        </ul>
        {meta && meta.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3 text-sm">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-9 rounded-lg border border-surface-dim bg-surface-container-lowest px-4 disabled:opacity-40">Previous</button>
            <span className="font-mono text-xs text-on-surface-variant">{page} / {meta.totalPages}</span>
            <button type="button" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)} className="h-9 rounded-lg border border-surface-dim bg-surface-container-lowest px-4 disabled:opacity-40">Next</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Mentors
