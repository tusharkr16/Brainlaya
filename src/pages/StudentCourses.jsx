import { useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { useMyEnrollments } from '../api/enrollments'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { PageHeader, btnPrimary } from '../components/DashboardParts'
import { CourseCover, CategoryTag } from '../components/CourseCard'

const FILTERS = ['All', 'In progress', 'Completed', 'Not started']

function StudentCourses() {
  const [filter, setFilter] = useState('All')
  const { data, isPending, isError, error, refetch } = useMyEnrollments()
  const enrollments = data?.data || []
  const groups = {
    All: enrollments,
    'In progress': enrollments.filter((e) => e.progress > 0 && e.progress < 100),
    Completed: enrollments.filter((e) => e.progress === 100),
    'Not started': enrollments.filter((e) => e.progress === 0),
  }
  const shown = groups[filter]

  return (
    <DashboardShell active="My Learning">
      <PageHeader title="My learning" sub={`${groups['In progress'].length} in progress · ${groups.Completed.length} completed`}>
        <Link to="/courses" className={btnPrimary}>Find a course</Link>
      </PageHeader>

      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}
      {!isPending && !isError && enrollments.length === 0 && (
        <EmptyState title="You are not enrolled in anything yet" description="Browse the catalog and start your first lesson" />
      )}

      {!isPending && !isError && enrollments.length > 0 && (
        <>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm transition-colors ${
                  filter === f ? 'bg-ink text-white' : 'border border-surface-dim bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {f}
                <span className="font-mono text-xs opacity-70 tabular-nums">{groups[f].length}</span>
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <p className="text-sm text-on-surface-variant">Nothing here yet</p>
          ) : (
            <div className="grid grid-cols-3 gap-6 max-xl:grid-cols-2 max-sm:grid-cols-1">
              {shown.map((e) => {
                const done = e.progress === 100
                return (
                  <Link
                    key={e.enrollmentId}
                    to={`/student/courses/${e.course._id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest transition-shadow hover:shadow-[var(--shadow-card-md)]"
                  >
                    <CourseCover course={e.course} className="aspect-[16/9]" />
                    <div className="flex flex-1 flex-col p-5">
                      <CategoryTag category={e.course.category} />
                      <p className="mt-3 line-clamp-2 text-[15px] font-medium text-on-surface">{e.course.title}</p>
                      <div className="mt-auto pt-5">
                        <div className="mb-2 flex justify-between text-xs text-on-surface-variant">
                          <span>{done ? 'Completed' : e.progress === 0 ? 'Not started' : 'In progress'}</span>
                          <span className="font-mono tabular-nums">{e.progress}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-surface-container-high">
                          <div className={`h-full rounded-full ${done ? 'bg-success' : 'bg-primary'}`} style={{ width: `${e.progress}%` }} />
                        </div>
                        <p className="mt-4 text-sm font-medium text-primary">{done ? 'Review course' : e.progress === 0 ? 'Start course' : 'Resume'}</p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  )
}

export default StudentCourses
