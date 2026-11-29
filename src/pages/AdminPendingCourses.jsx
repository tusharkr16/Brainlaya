import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { CourseCover } from '../components/CourseCard'
import { Modal } from '@/components/ui/modal'
import { usePendingCourses, useApproveCourse, useRejectCourse } from '../api/admin'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'

function RejectModal({ course, onClose, onReject, submitting, error }) {
  const [reason, setReason] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onReject(reason)
  }

  return (
    <Modal open onClose={onClose} className="max-w-md p-7">
      <h3 className="mb-1 text-xl font-medium text-on-surface">Reject changes</h3>
      <p className="mb-5 text-sm text-on-surface-variant">
        For &ldquo;{course.title}&rdquo; — the teacher will see this reason.
      </p>
      {error && <p className="mb-4 rounded-lg bg-error/10 px-4 py-2.5 text-sm font-medium text-error">{error}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <textarea
          required
          minLength={3}
          rows={4}
          autoFocus
          placeholder="Explain what needs to change..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-secondary"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-error px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-error/90 disabled:opacity-60"
        >
          {submitting ? 'Rejecting…' : 'Reject'}
        </button>
      </form>
    </Modal>
  )
}

function AdminPendingCourses() {
  const navigate = useNavigate()
  const { data, isPending, isError, error, refetch } = usePendingCourses()
  const approveCourse = useApproveCourse()
  const rejectCourse = useRejectCourse()
  const [rejectingCourse, setRejectingCourse] = useState(null)

  const courses = data?.data || []

  return (
    <DashboardShell active="Approval Queue">
      <div className="mb-6">
        <h1 className="font-display text-[36px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface">Approval queue</h1>
        <p className="mt-2 text-[15px] text-on-surface-variant">{courses.length ? `${courses.length} waiting for a decision` : 'New courses and edits to live courses'}</p>
      </div>

      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}

      {!isPending && !isError && (
        courses.length === 0 ? (
          <EmptyState title="Nothing waiting for review" description="New submissions show up here" />
        ) : (
          <div className="space-y-4">
            {courses.map((course) => {
              const isEdit = course.status === 'approved' && course.pendingChanges
              return (
                <div key={course._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-surface-dim bg-surface-container-lowest p-4">
                  <button type="button" onClick={() => navigate(`/admin/courses/${course._id}`)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                    <CourseCover course={course} className="h-20 w-32 shrink-0 rounded-lg" />
                    <span className="min-w-0">
                    <span
                      className={
                        isEdit
                          ? 'mb-2 inline-block rounded-md bg-accent-design px-2 py-0.5 text-xs font-medium text-primary'
                          : 'mb-2 inline-block rounded-md bg-saffron-soft px-2 py-0.5 text-xs font-medium text-on-saffron'
                      }
                    >
                      {isEdit ? 'Edit to live course' : 'New course submission'}
                    </span>
                    <span className="block font-medium text-on-surface hover:underline">{course.title}</span>
                    <span className="mt-1 block text-sm text-on-surface-variant">
                      {course.teacherId?.name} · {course.category} · {course.price ? `$${course.price}` : 'Free'}
                    </span>
                    {isEdit && (
                      <p className="mt-1 text-xs text-on-surface-variant">
                        Proposed: {Object.keys(course.pendingChanges).join(', ')}
                      </p>
                    )}
                    </span>
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/courses/${course._id}`)}
                      className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low"
                    >
                      View details
                    </button>
                    <button
                      type="button"
                      onClick={() => approveCourse.mutate(course._id)}
                      disabled={approveCourse.isPending}
                      className="rounded-lg bg-success px-4 py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-60"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectingCourse(course)}
                      className="rounded-lg border border-error/30 px-4 py-2.5 text-sm font-medium text-error transition-colors hover:bg-error/10"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}

      {approveCourse.error && (
        <p role="alert" className="mt-4 rounded-lg bg-error/10 px-4 py-2.5 text-sm font-medium text-error">
          {approveCourse.error.message}
        </p>
      )}

      {rejectingCourse && (
        <RejectModal
          course={rejectingCourse}
          submitting={rejectCourse.isPending}
          error={rejectCourse.error?.message}
          onClose={() => setRejectingCourse(null)}
          onReject={(reason) =>
            rejectCourse.mutate(
              { id: rejectingCourse._id, reason },
              { onSuccess: () => setRejectingCourse(null) }
            )
          }
        />
      )}
    </DashboardShell>
  )
}

export default AdminPendingCourses
