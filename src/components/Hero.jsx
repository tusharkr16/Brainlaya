import { Link } from 'react-router-dom'
import heroImg from '../assets/hero.jpg'
import { useCourses } from '../api/courses'
import { CourseCover } from './CourseCard'


function Hero() {
  const { data } = useCourses({ limit: 1 })
  const featured = data?.data?.[0]
  return (
    <section className="px-16 pt-24 pb-32 max-lg:px-6 max-lg:pt-12 max-lg:pb-16">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-20 max-lg:grid-cols-1 max-lg:gap-12">
        <div>
          <h1 className="font-display text-[64px] leading-[1.04] font-normal tracking-[-0.03em] text-on-surface max-lg:text-[40px]">
            Live classes and recorded courses, taught by real teachers
          </h1>

          <p className="mt-6 max-w-[36rem] text-lg leading-[1.6] text-on-surface-variant">
            Follow your school or college curriculum, or build skills for work. Join a teacher
            in a scheduled session, or learn at your own pace.
          </p>

          <div className="mt-10 flex items-center gap-3 max-sm:flex-col max-sm:items-stretch">
            <Link
              to="/courses"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-5 text-base font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-primary-hover active:scale-[0.98]"
            >
              Browse courses
            </Link>
            <Link
              to="/mentors"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-surface-dim bg-surface-container-lowest px-5 text-base font-medium text-on-surface transition-[border-color,transform] duration-150 ease-out hover:border-outline active:scale-[0.98]"
            >
              Meet the teachers
            </Link>
          </div>
        </div>

        <div className="relative pb-10">
          <div className="overflow-hidden rounded-2xl border border-surface-dim">
            <img
              src={heroImg}
              alt="Students working together around a table with laptops"
              className="block aspect-[4/3] w-full object-cover"
            />
          </div>

          {featured && (
            <Link
              to={`/courses/${featured._id}`}
              className="absolute bottom-0 -left-10 flex w-[340px] gap-4 rounded-xl border border-surface-dim bg-surface-container-lowest p-4 shadow-[var(--shadow-card-md)] transition-colors hover:border-outline max-lg:left-4"
            >
              <CourseCover course={featured} className="h-16 w-16 shrink-0 rounded-lg" />
              <div className="min-w-0">
                <p className="font-mono text-xs text-on-saffron">New · {featured.lessonCount} lessons</p>
                <p className="mt-1 line-clamp-2 text-[15px] leading-[1.35] font-medium text-on-surface">{featured.title}</p>
                <p className="mt-1 text-sm text-on-surface-variant">{featured.teacherId?.name}</p>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

export default Hero
