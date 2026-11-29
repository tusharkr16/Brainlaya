import { useNavigate } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import CourseForm from '../components/CourseForm'
import { useCreateCourse } from '../api/courses'

function CreateCourse() {
  const navigate = useNavigate()
  const createCourse = useCreateCourse()

  return (
    <DashboardShell active="My Courses">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="font-display text-[36px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface">New course</h1>
          <p className="mt-1 text-on-surface-variant">
            It starts as a draft. Add lessons, then submit it for review when it is ready
          </p>
        </div>

        <CourseForm
          submitLabel="Create draft"
          submitting={createCourse.isPending}
          error={createCourse.error?.message}
          onCancel={() => navigate('/teacher/courses')}
          onSubmit={(body) =>
            createCourse.mutate(body, {
              onSuccess: (res) => navigate(`/teacher/courses/${res.data._id}`),
            })
          }
        />
      </div>
    </DashboardShell>
  )
}

export default CreateCourse
