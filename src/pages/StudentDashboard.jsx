import { Link } from 'react-router-dom'
import { CalendarDays, ClipboardCheck, Video } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { useMyEnrollments, useUpcomingSessions } from '../api/enrollments'
import { useMyAssignments } from '../api/assignments'
import { useSavedCourses, useSaveToggle } from '../api/payments'
import { useAuthStore } from '../store/authStore'
import { useNotificationStore } from '../store/notificationStore'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { timeAgo, Panel, Stat, StatRow, btnPrimary, btnQuiet } from '../components/DashboardParts'
import CourseCard, { CourseCover, CategoryTag } from '../components/CourseCard'

function startsIn(date) {
  const ms = date - Date.now()
  const h = Math.floor(ms / 3600000)
  const m = Math.max(0, Math.floor((ms % 3600000) / 60000))
  if (ms <= 15 * 60000) return 'starting now'
  if (h >= 48) return `in ${Math.floor(h / 24)} days`
  if (h >= 24) return "tomorrow"
  return h > 0 ? `in ${h}h ${m}m` : `in ${m}m`
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

function StudentDashboard() {
  const user = useAuthStore((s) => s.user)
  const { data, isPending, isError, error, refetch } = useMyEnrollments()
  const { data: sessionsData } = useUpcomingSessions()
  const { data: assignmentsData } = useMyAssignments()
  const { data: savedData } = useSavedCourses()
  const { isSaved, onToggleSave } = useSaveToggle(user)
  const notifications = useNotificationStore((s) => s.items)

  const enrollments = data?.data || []
  const sessions = (sessionsData?.data || []).map((s) => ({ ...s, date: new Date(s.scheduledAt) }))
  const saved = savedData?.data || []
  const due = (assignmentsData?.data || []).filter((a) => !a.submission && a.dueDate && new Date(a.dueDate) > Date.now())
  const completed = enrollments.filter((e) => e.progress === 100)
  const inProgress = enrollments.filter((e) => e.progress > 0 && e.progress < 100)
  const avgProgress = enrollments.length ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length) : 0
  // In-progress courses first (closest to done on top), then the rest.
  const ordered = [...inProgress.sort((a, b) => b.progress - a.progress), ...enrollments.filter((e) => !inProgress.includes(e))]
  const next = sessions[0]

  return (
    <DashboardShell active="Dashboard">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-on-surface-variant">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="mt-1 font-display text-[36px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface">
            {greeting()}, {user?.name?.split(' ')[0]}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link to="/student/schedule" className={btnQuiet}><CalendarDays size={16} strokeWidth={1.5} />Calendar</Link>
          <Link to="/courses" className={btnPrimary}>Browse courses</Link>
        </div>
      </div>

      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}

      {!isPending && !isError && (
        <>
          {next && (
            <section className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 rounded-2xl bg-ink p-6 text-white max-md:grid-cols-1">
              <div className="flex min-w-0 items-center gap-5">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-saffron text-on-saffron">
                  <span className="text-xs">{next.date.toLocaleDateString(undefined, { month: 'short' })}</span>
                  <span className="font-display text-2xl leading-none">{next.date.getDate()}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-on-ink-variant">Next live class · {startsIn(next.date)}</p>
                  <p className="mt-1 truncate text-xl font-medium">{next.title}</p>
                  <p className="truncate text-sm text-on-ink-variant">
                    {next.courseId?.title} · {next.date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link to="/student/schedule" className="inline-flex h-10 items-center rounded-lg border border-white/20 px-4 text-sm hover:bg-white/10">All classes</Link>
                {next.date - Date.now() < 15 * 60000 ? (
                  <a href={next.meetingLink} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg bg-saffron px-4 text-sm font-medium text-on-saffron">
                    <Video size={16} strokeWidth={1.5} />Join class
                  </a>
                ) : (
                  <Link to={`/student/courses/${next.courseId?._id}`} className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-medium text-ink">Open course</Link>
                )}
              </div>
            </section>
          )}

          <StatRow>
            <Stat label="Enrolled" value={enrollments.length} />
            <Stat label="In progress" value={inProgress.length} />
            <Stat label="Completed" value={completed.length} />
            <Stat label="Average progress" value={`${avgProgress}%`} />
          </StatRow>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex min-w-0 flex-col gap-6">
              <Panel title="Continue learning" link={{ to: '/student/courses', label: 'All my courses' }}>
                {enrollments.length === 0 ? (
                  <EmptyState title="No courses yet" description="Browse the catalog and enroll in your first course" />
                ) : (
                  <ul className="divide-y divide-surface-dim">
                    {ordered.slice(0, 5).map((e) => (
                      <li key={e.enrollmentId}>
                        <Link to={`/student/courses/${e.course._id}`} className="-mx-3 flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-surface">
                          <CourseCover course={e.course} className="h-14 w-20 shrink-0 rounded-lg" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-medium text-on-surface">{e.course.title}</p>
                            <div className="mt-1"><CategoryTag category={e.course.category} /></div>
                          </div>
                          <div className="flex w-40 shrink-0 items-center gap-3 max-sm:w-auto">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high max-sm:hidden">
                              <div className={`h-full rounded-full ${e.progress === 100 ? 'bg-success' : 'bg-primary'}`} style={{ width: `${e.progress}%` }} />
                            </div>
                            <span className="w-10 text-right font-mono text-xs text-on-surface-variant tabular-nums">{e.progress}%</span>
                          </div>
                          <span className="w-16 shrink-0 text-right text-sm font-medium text-primary max-sm:hidden">
                            {e.progress === 0 ? 'Start' : e.progress === 100 ? 'Review' : 'Resume'}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              {saved.length > 0 && (
                <Panel title="Saved for later" link={{ to: '/student/saved', label: `All ${saved.length} saved` }}>
                  <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
                    {saved.slice(0, 3).map((c) => (
                      <CourseCard key={c._id} course={c} saved={isSaved(c._id)} onToggleSave={onToggleSave} />
                    ))}
                  </div>
                </Panel>
              )}
            </div>

            <div className="flex flex-col gap-6">
              <Panel title="Due soon">
                {due.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">Nothing due right now</p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {due.slice(0, 4).map((a) => {
                      const days = Math.ceil((new Date(a.dueDate) - Date.now()) / 864e5)
                      return (
                        <li key={a._id}>
                          <Link to={`/student/courses/${a.courseId?._id}`} className="-m-2 flex gap-3 rounded-lg p-2 hover:bg-surface">
                            <ClipboardCheck size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-on-surface">{a.title}</p>
                              <p className="truncate text-sm text-on-surface-variant">{a.courseId?.title}</p>
                            </div>
                            <span className={`h-6 shrink-0 rounded-md px-2 font-mono text-xs leading-6 ${days <= 2 ? 'bg-red-50 text-error' : 'bg-saffron-soft text-on-saffron'}`}>
                              {days <= 1 ? 'tomorrow' : `${days}d`}
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Panel>

              <Panel title="Upcoming live classes" link={{ to: '/student/schedule', label: 'Calendar' }}>
                {sessions.length <= 1 ? (
                  <p className="text-sm text-on-surface-variant">{sessions.length ? 'Nothing else scheduled' : 'No live classes scheduled'}</p>
                ) : (
                  <ul className="flex flex-col gap-4">
                    {sessions.slice(1, 4).map((s) => (
                      <li key={s._id} className="flex gap-3">
                        <Video size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-on-surface">{s.title}</p>
                          <p className="truncate text-sm text-on-surface-variant">{s.courseId?.title}</p>
                          <p className="mt-1 font-mono text-xs text-outline tabular-nums">
                            {s.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {s.date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} · {startsIn(s.date)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              <Panel title="Activity" link={{ to: '/student/notifications', label: 'All' }}>
                {notifications.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">No updates yet</p>
                ) : (
                  <ul className="flex flex-col gap-4">
                    {notifications.slice(0, 5).map((n) => (
                      <li key={n._id} className="flex gap-3">
                        <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? 'bg-surface-dim' : 'bg-saffron'}`} />
                        <div className="min-w-0">
                          <p className="text-sm leading-[1.45] text-on-surface">{n.message}</p>
                          <p className="mt-0.5 font-mono text-xs text-outline">{timeAgo(n.createdAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

export default StudentDashboard
