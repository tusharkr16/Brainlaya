import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, UsersRound, Eye } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { useMyCourses, useSubmitCourse, useDeleteCourse } from '../api/courses'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { PageHeader, StatusLabel, btnPrimary } from '../components/DashboardParts'
import { CourseCover, CategoryTag, Price } from '../components/CourseCard'
import { STATUS_BADGE } from '../lib/constants'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'approved', label: 'Live' },
  { key: 'pending_approval', label: 'In review' },
  { key: 'draft', label: 'Drafts' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'archived', label: 'Archived' },
]

function TeacherCourseCard({ course, onSubmit, onDelete, submitting, deleting, confirming }) {
  const canSubmit = course.status === 'draft' || course.status === 'rejected'
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
      <div className="relative">
        <CourseCover course={course} className="aspect-[16/9]" />
        <span className="absolute top-3 left-3 rounded-md bg-white">
          <StatusLabel meta={STATUS_BADGE[course.status]} />
        </span>
        {course.pendingChanges && (
          <span className="absolute top-3 right-3 rounded-md bg-saffron px-2 py-0.5 text-xs font-medium text-on-saffron">Edit in review</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between">
          <CategoryTag category={course.category} />
          <Price price={course.price} className="text-sm text-on-surface" />
        </div>
        <Link to={`/teacher/courses/${course._id}`} className="mt-3 line-clamp-2 text-[15px] font-medium text-on-surface hover:underline">
          {course.title}
        </Link>
        {course.status === 'rejected' && course.rejectionReason && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-error">{course.rejectionReason}</p>
        )}
        <div className="mt-3 flex gap-4 font-mono text-xs text-on-surface-variant tabular-nums">
          <span className="flex items-center gap-1"><UsersRound size={13} strokeWidth={1.5} />{course.enrollmentCount || 0} students</span>
          <span className="flex items-center gap-1"><Eye size={13} strokeWidth={1.5} />{(course.views || 0).toLocaleString()} views</span>
        </div>

        <div className="mt-auto flex gap-2 pt-5">
          <Link to={`/teacher/courses/${course._id}`} className="flex h-9 flex-1 items-center justify-center rounded-lg border border-surface-dim text-sm font-medium text-on-surface hover:bg-surface-container-low">
            Manage
          </Link>
          {canSubmit && (
            <button type="button" disabled={submitting} onClick={() => onSubmit(course._id)} className="h-9 flex-1 rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60">
              {submitting ? 'Submitting' : 'Submit for review'}
            </button>
          )}
          {course.status !== 'archived' && (
            <button
              type="button"
              disabled={deleting}
              onClick={() => onDelete(course._id)}
              className={`h-9 rounded-lg px-3 text-sm font-medium transition-colors disabled:opacity-60 ${confirming ? 'bg-error text-white' : 'border border-surface-dim text-error hover:bg-red-50'}`}
            >
              {confirming ? 'Confirm delete' : 'Delete'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

function TeacherCourses() {
  const [tab, setTab] = useState('all')
  const [confirmId, setConfirmId] = useState(null)
  const { data, isPending, isError, error, refetch } = useMyCourses()
  const submitCourse = useSubmitCourse()
  const deleteCourse = useDeleteCourse()

  const courses = data?.data || []
  const count = (key) => (key === 'all' ? courses.length : courses.filter((c) => c.status === key).length)
  const visible = tab === 'all' ? courses : courses.filter((c) => c.status === tab)
  const students = courses.reduce((s, c) => s + (c.enrollmentCount || 0), 0)

  const handleDelete = (id) => {
    if (confirmId !== id) return setConfirmId(id)
    deleteCourse.mutate({ id }, { onSettled: () => setConfirmId(null) })
  }

  return (
    <DashboardShell active="My Courses">
      <PageHeader title="My courses" sub={`${courses.length} courses · ${students} students enrolled`}>
        <Link to="/teacher/courses/new" className={btnPrimary}>
          <Plus size={16} strokeWidth={1.5} /> New course
        </Link>
      </PageHeader>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm transition-colors ${
              tab === t.key ? 'bg-ink text-white' : 'border border-surface-dim bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t.label}
            <span className="font-mono text-xs opacity-70 tabular-nums">{count(t.key)}</span>
          </button>
        ))}
      </div>

      {deleteCourse.error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-error">{deleteCourse.error.message}</p>}
      {submitCourse.error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-error">{submitCourse.error.message}</p>}
      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}

      {!isPending && !isError && (visible.length === 0 ? (
        <EmptyState title="Nothing here yet" description={tab === 'all' ? 'Create your first course to get started' : 'No courses with this status'} />
      ) : (
        <div className="grid grid-cols-3 gap-6 max-xl:grid-cols-2 max-sm:grid-cols-1">
          {visible.map((c) => (
            <TeacherCourseCard
              key={c._id}
              course={c}
              onSubmit={(id) => submitCourse.mutate(id)}
              onDelete={handleDelete}
              submitting={submitCourse.isPending}
              deleting={deleteCourse.isPending}
              confirming={confirmId === c._id}
            />
          ))}
        </div>
      ))}
    </DashboardShell>
  )
}

export default TeacherCourses
