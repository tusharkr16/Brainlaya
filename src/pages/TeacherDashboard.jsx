import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { useMyCourses } from '../api/courses'
import { useNotificationStore } from '../store/notificationStore'
import { LoadingState, ErrorState } from '../components/StateViews'
import { STATUS_BADGE } from '../lib/constants'
import { timeAgo, Panel, Stat, StatRow, PageHeader, StatusLabel, btnPrimary } from '../components/DashboardParts'
import { CourseCover } from '../components/CourseCard'
import { useSchedule } from '../api/schedule'

function TeacherDashboard() {
  const { data, isPending, isError, error, refetch } = useMyCourses()
  const notifications = useNotificationStore((s) => s.items)
  const { data: scheduleData } = useSchedule()
  const todayClasses = (scheduleData?.data || []).filter((c) => c.dayOfWeek === new Date().getDay())

  const courses = data?.data || []
  const totalStudents = courses.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0)
  const totalViews = courses.reduce((sum, c) => sum + (c.views || 0), 0)
  const pendingCount = courses.filter((c) => c.status === 'pending_approval').length
  const recentCourses = [...courses].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5)

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <DashboardShell active="Dashboard">
      <PageHeader
        title={today}
        sub={pendingCount > 0 ? `${pendingCount} ${pendingCount === 1 ? 'course' : 'courses'} waiting for review` : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`}
      >
        <Link to="/teacher/courses/new" className={btnPrimary}>
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
          New course
        </Link>
      </PageHeader>

      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}

      {!isPending && !isError && (
        <>
          <StatRow>
            <Stat label="Students" value={totalStudents.toLocaleString()} />
            <Stat label="Courses" value={courses.length} />
            <Stat label="In review" value={pendingCount} />
            <Stat label="Views" value={totalViews.toLocaleString()} />
          </StatRow>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <Panel title="Recent courses" link={{ to: '/teacher/courses', label: 'All courses' }}>
              {recentCourses.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No courses yet. Create one to get started</p>
              ) : (
                <ul className="divide-y divide-surface-dim">
                  {recentCourses.map((course) => (
                    <li key={course._id}>
                      <Link
                        to={`/teacher/courses/${course._id}`}
                        className="-mx-3 flex items-center gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-surface"
                      >
                        <CourseCover course={course} className="h-12 w-16 shrink-0 rounded-lg" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-medium text-on-surface">{course.title}</p>
                          <p className="mt-0.5 text-sm text-on-surface-variant">{course.category}</p>
                        </div>
                        <span className="w-24 shrink-0 whitespace-nowrap text-right font-mono text-xs text-on-surface-variant tabular-nums max-sm:hidden">
                          {(course.enrollmentCount || 0).toLocaleString()} students
                        </span>
                        <span className="w-28 shrink-0 text-right">
                          <StatusLabel meta={STATUS_BADGE[course.status]} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <div className="flex flex-col gap-6">
            <Panel title="Today's classes" link={{ to: '/teacher/schedule', label: 'Week' }}>
              {todayClasses.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No classes today</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {todayClasses.map((c) => (
                    <li key={c._id} className="flex items-center gap-3 rounded-lg border-l-[3px] bg-surface px-3 py-2" style={{ borderColor: c.color }}>
                      <span className="font-mono text-xs text-on-surface-variant tabular-nums">{c.startTime}</span>
                      <span className="min-w-0 flex-1 truncate text-sm text-on-surface">{c.courseId?.title || c.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel title="Activity">
              {notifications.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No activity yet</p>
              ) : (
                <ul className="flex flex-col gap-4">
                  {notifications.slice(0, 7).map((n) => (
                    <li key={n._id} className="flex gap-3">
                      <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? 'bg-surface-dim' : 'bg-primary'}`} />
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

export default TeacherDashboard
