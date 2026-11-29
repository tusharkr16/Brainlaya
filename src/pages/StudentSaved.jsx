import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import CourseCard from '../components/CourseCard'
import { PageHeader, btnPrimary } from '../components/DashboardParts'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { useSavedCourses, useSaveToggle } from '../api/payments'
import { useAuthStore } from '../store/authStore'

function StudentSaved() {
  const user = useAuthStore((s) => s.user)
  const { data, isPending, isError, error, refetch } = useSavedCourses()
  const { isSaved, onToggleSave } = useSaveToggle(user)
  const courses = data?.data || []

  return (
    <DashboardShell active="Saved">
      <PageHeader title="Saved courses" sub={`${courses.length} ${courses.length === 1 ? 'course' : 'courses'} you are interested in`}>
        <Link to="/courses" className={btnPrimary}>Browse courses</Link>
      </PageHeader>
      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}
      {!isPending && !isError && courses.length === 0 && (
        <EmptyState title="Nothing saved yet" description="Use the bookmark on any course to keep it here" />
      )}
      <div className="grid grid-cols-4 gap-6 max-2xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {courses.map((c) => (
          <CourseCard key={c._id} course={c} saved={isSaved(c._id)} onToggleSave={onToggleSave} />
        ))}
      </div>
    </DashboardShell>
  )
}

export default StudentSaved
