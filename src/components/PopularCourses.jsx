import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useCourses } from '../api/courses'
import { useSaveToggle } from '../api/payments'
import { useAuthStore } from '../store/authStore'
import CourseCard from './CourseCard'
import { CATEGORIES } from '../lib/constants'

const TABS = ['All', ...CATEGORIES.filter((c) => c !== 'Other')]

function PopularCourses() {
  const user = useAuthStore((s) => s.user)
  const [tab, setTab] = useState('All')
  const { data } = useCourses({ category: tab === 'All' ? undefined : tab, limit: 8 })
  const { isSaved, onToggleSave } = useSaveToggle(user)
  const courses = data?.data || []

  return (
    <section className="border-t border-surface-dim bg-surface px-16 py-24 max-lg:px-6 max-lg:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface max-lg:text-[32px]">Courses starting now</h2>
            <p className="mt-4 max-w-xl text-lg leading-[1.6] text-on-surface-variant">Each one has a teacher, a schedule of live classes and recordings of every session</p>
          </div>
          <Link to="/courses" className="inline-flex items-center gap-2 text-[15px] font-medium text-primary hover:underline">
            {data?.meta ? `All ${data.meta.total} courses` : 'All courses'}
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 flex gap-1 overflow-x-auto border-b border-surface-dim [scrollbar-width:none]" role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`shrink-0 border-b-2 px-4 pb-3 text-sm transition-colors ${
                tab === t ? 'border-ink font-medium text-on-surface' : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-4 gap-6 max-xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {courses.map((c) => (
            <CourseCard key={c._id} course={c} saved={isSaved(c._id)} onToggleSave={onToggleSave} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default PopularCourses
