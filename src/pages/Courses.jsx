import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { useCourses } from '../api/courses'
import { useSaveToggle } from '../api/payments'
import { useAuthStore } from '../store/authStore'
import { ErrorState, EmptyState } from '../components/StateViews'
import CourseCard from '../components/CourseCard'
import { CATEGORIES, categoryStyle } from '../lib/constants'

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
      <div className="aspect-[16/10] animate-pulse bg-surface-container-high" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-20 animate-pulse rounded bg-surface-container-high" />
        <div className="h-4 w-full animate-pulse rounded bg-surface-container-high" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-container-high" />
      </div>
    </div>
  )
}

function Courses() {
  const user = useAuthStore((s) => s.user)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [free, setFree] = useState(false)
  const [page, setPage] = useState(1)
  const { isSaved, onToggleSave } = useSaveToggle(user)

  const { data, isPending, isError, error, refetch } = useCourses({ q, category, free: free || undefined, page, limit: 12 })
  const courses = data?.data || []
  const meta = data?.meta
  const hasFilters = q || category || free

  function clearFilters() {
    setQ('')
    setCategory('')
    setFree(false)
    setPage(1)
  }

  const chip = (active, style) =>
    `inline-flex h-9 shrink-0 items-center rounded-lg border px-3 text-sm transition-colors ${
      active ? 'border-transparent font-medium' : 'border-surface-dim bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
    }`

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-ink px-16 pt-16 pb-20 max-lg:px-6 max-lg:pt-10 max-lg:pb-14">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-[48px] leading-[1.1] font-normal tracking-[-0.02em] text-white max-lg:text-[34px]">Courses</h1>
          <p className="mt-3 max-w-xl text-lg text-on-ink-variant">
            {meta ? `${meta.total} courses` : 'Courses'} in maths, science, technology, design, business and the arts. Each one has live classes and recordings.
          </p>
          <label className="mt-8 flex h-12 max-w-xl items-center gap-3 rounded-xl bg-white px-4 focus-within:ring-2 focus-within:ring-saffron">
            <Search size={18} strokeWidth={1.5} className="text-outline" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search by topic or title"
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

      <div className="mx-auto max-w-7xl px-16 py-10 max-lg:px-6">
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button type="button" onClick={() => { setCategory(''); setPage(1) }} className={`${chip(!category)} ${!category ? 'bg-ink text-white' : ''}`}>
            All
          </button>
          {CATEGORIES.map((cat) => {
            const c = categoryStyle(cat)
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => { setCategory(active ? '' : cat); setPage(1) }}
                className={chip(active)}
                style={active ? { background: c.tint, color: c.text } : undefined}
              >
                {cat}
              </button>
            )
          })}
          <label className="ml-auto flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-surface-dim bg-surface-container-lowest px-3 text-sm text-on-surface-variant">
            <input type="checkbox" checked={free} onChange={(e) => { setFree(e.target.checked); setPage(1) }} className="accent-primary" />
            Free only
          </label>
        </div>

        <div className="mb-5 flex items-center justify-between text-sm text-on-surface-variant">
          <p>{isPending ? 'Loading courses' : `${meta?.total ?? courses.length} ${(meta?.total ?? courses.length) === 1 ? 'course' : 'courses'}${hasFilters ? ' match' : ''}`}</p>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="flex items-center gap-1 hover:text-on-surface">
              <X size={14} strokeWidth={1.5} /> Clear filters
            </button>
          )}
        </div>

        {isPending && (
          <div className="grid grid-cols-4 gap-6 max-xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
            {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        )}
        {isError && <ErrorState message={error.message} onRetry={refetch} />}
        {!isPending && !isError && courses.length === 0 && (
          <EmptyState title="No courses match" description="Try another search or clear the filters" />
        )}

        {!isPending && !isError && courses.length > 0 && (
          <>
            <div className="grid grid-cols-4 gap-6 max-xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} saved={isSaved(course._id)} onToggleSave={onToggleSave} />
              ))}
            </div>
            {meta && meta.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3 text-sm">
                <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-9 rounded-lg border border-surface-dim bg-surface-container-lowest px-4 disabled:opacity-40">
                  Previous
                </button>
                <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                  {page} / {meta.totalPages}
                </span>
                <button type="button" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)} className="h-9 rounded-lg border border-surface-dim bg-surface-container-lowest px-4 disabled:opacity-40">
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Courses
