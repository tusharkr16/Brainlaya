import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Bookmark, Check, ChevronRight, Lock, PlayCircle, Radio, Share2, UsersRound, CalendarDays, Languages, MapPin } from 'lucide-react'
import { useCourse, useCourses } from '../api/courses'
import { useEnroll, useUnenroll, useMyEnrollments } from '../api/enrollments'
import { useSaveToggle } from '../api/payments'
import { useLessons } from '../api/lessons'
import { useTeacherProfile } from '../api/users'
import { useAuthStore } from '../store/authStore'
import { getSocket } from '../lib/socket'
import { mediaUrl } from '../lib/media'
import { LoadingState, ErrorState } from '../components/StateViews'
import CourseCard, { CategoryTag, Price } from '../components/CourseCard'
import Avatar from '../components/Avatar'

const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
const fmtTime = (d) => new Date(d).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })

function CourseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { data, isPending, isError, error, refetch } = useCourse(id)
  const course = data?.data

  const { data: myEnrollments } = useMyEnrollments(user?.role === 'student')
  const isEnrolled = (myEnrollments?.data || []).some((e) => e.course._id === id)
  const isOwner = Boolean(user && course && user.id === course.teacherId?._id)
  const { data: lessonsData } = useLessons(id)
  const { data: teacherProfile } = useTeacherProfile(course?.teacherId?._id)
  const { data: relatedData } = useCourses(course ? { category: course.category, limit: 5 } : {}, Boolean(course))
  const { isSaved, onToggleSave } = useSaveToggle(user)

  const enroll = useEnroll()
  const unenroll = useUnenroll()
  const [liveCount, setLiveCount] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const socket = getSocket()
    if (!socket || !id) return
    socket.emit('course:watch', id)
    const onCount = (p) => p.courseId === id && setLiveCount(p.count)
    socket.on('course:enrollment-count', onCount)
    return () => {
      socket.emit('course:unwatch', id)
      socket.off('course:enrollment-count', onCount)
    }
  }, [id])

  if (isPending) return <div className="mx-auto max-w-5xl px-8 py-20"><LoadingState /></div>
  if (isError) return <div className="mx-auto max-w-5xl px-8 py-20"><ErrorState message={error.message} onRetry={refetch} /></div>

  const lessons = lessonsData?.data || []
  const teacher = teacherProfile?.data || course.teacherId || {}
  const related = (relatedData?.data || []).filter((c) => c._id !== id).slice(0, 4)
  const enrollmentCount = liveCount ?? course.enrollmentCount
  const preview = lessons.find((l) => l.preview || l.videoLink)
  const previewUrl = preview?.preview || preview?.videoLink
  const now = Date.now()
  const nextLive = lessons.find((l) => l.scheduledAt && new Date(l.scheduledAt) > now)
  const liveCount2 = lessons.filter((l) => l.scheduledAt).length
  const saved = isSaved(id)
  const paid = course.price > 0

  const handlePrimary = () => {
    if (!user) return navigate('/login', { state: { from: `/courses/${id}` } })
    if (isEnrolled) return navigate(`/student/courses/${id}`)
    if (paid) return navigate(`/checkout/${id}`)
    enroll.mutate(id)
  }

  const copyLink = () =>
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })

  const canBuy = !user || user.role === 'student'

  return (
    <div className="bg-surface">
      {/* Header band */}
      <section className="bg-ink px-16 pt-10 pb-16 max-lg:px-6">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_380px] gap-12 max-lg:grid-cols-1">
          <div>
            <nav className="flex items-center gap-1 text-sm text-on-ink-variant" aria-label="Breadcrumb">
              <Link to="/courses" className="hover:text-white">Courses</Link>
              <ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>{course.category}</span>
            </nav>
            <h1 className="mt-6 font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-white max-lg:text-[32px]">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-[1.6] text-on-ink-variant">{course.description}</p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-on-ink">
              <Link to={`/users/${teacher._id || course.teacherId?._id}`} className="flex items-center gap-2 hover:text-white">
                <Avatar src={teacher.avatar || course.teacherId?.avatar} name={teacher.name} size={28} />
                {teacher.name || course.teacherId?.name}
              </Link>
              <span className="flex items-center gap-1.5"><UsersRound size={16} strokeWidth={1.5} aria-hidden="true" />{enrollmentCount} students</span>
              <span className="flex items-center gap-1.5"><PlayCircle size={16} strokeWidth={1.5} aria-hidden="true" />{lessons.length} lessons</span>
              {liveCount2 > 0 && <span className="flex items-center gap-1.5"><Radio size={16} strokeWidth={1.5} aria-hidden="true" />{liveCount2} live classes</span>}
            </div>
          </div>

          {/* Purchase card */}
          <aside className="self-start overflow-hidden rounded-2xl bg-surface-container-lowest shadow-[var(--shadow-card-lg)] lg:row-span-2 lg:mb-[-160px]">
            {previewUrl ? (
              <video src={previewUrl} poster={mediaUrl(course.thumbnail)} controls preload="none" className="aspect-video w-full bg-black object-cover" />
            ) : (
              course.thumbnail && <img src={mediaUrl(course.thumbnail)} alt="" className="aspect-video w-full object-cover" />
            )}
            <div className="p-6">
              {previewUrl && <p className="mb-4 text-xs text-on-surface-variant">Preview: first lesson</p>}
              <div className="flex items-baseline justify-between">
                <Price price={course.price} className="text-[32px] leading-none text-on-surface" />
                <CategoryTag category={course.category} />
              </div>

              {isOwner ? (
                <p className="mt-5 rounded-lg bg-surface-container-low p-3 text-sm text-on-surface-variant">This is your course. Students see the enroll button here.</p>
              ) : canBuy ? (
                <>
                  <button
                    type="button"
                    onClick={handlePrimary}
                    disabled={enroll.isPending}
                    className="mt-5 flex h-11 w-full items-center justify-center rounded-lg bg-primary text-[15px] font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
                  >
                    {enroll.isPending ? 'Enrolling' : isEnrolled ? 'Go to course' : paid ? `Buy for $${course.price}` : 'Enroll for free'}
                  </button>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => (user ? onToggleSave?.(id, saved) : navigate('/login', { state: { from: `/courses/${id}` } }))}
                      aria-pressed={saved}
                      className="flex h-10 items-center justify-center gap-2 rounded-lg border border-surface-dim text-sm text-on-surface transition-colors hover:bg-surface-container-low"
                    >
                      <Bookmark size={16} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                      {saved ? 'Saved' : 'Save'}
                    </button>
                    <button type="button" onClick={copyLink} className="flex h-10 items-center justify-center gap-2 rounded-lg border border-surface-dim text-sm text-on-surface transition-colors hover:bg-surface-container-low">
                      <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
                      {copied ? 'Link copied' : 'Share'}
                    </button>
                  </div>
                  {isEnrolled && (
                    <button type="button" onClick={() => unenroll.mutate(id)} className="mt-3 w-full text-center text-xs text-on-surface-variant hover:text-error">
                      Leave this course
                    </button>
                  )}
                  {(enroll.error || unenroll.error) && <p className="mt-3 text-sm text-error">{(enroll.error || unenroll.error).message}</p>}
                </>
              ) : null}

              {nextLive && (
                <div className="mt-5 flex items-start gap-3 rounded-lg bg-saffron-soft p-3 text-sm text-on-saffron">
                  <CalendarDays size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Next live class: <span className="font-medium">{nextLive.title}</span>
                    <span className="mt-0.5 block font-mono text-xs">{fmtDate(nextLive.scheduledAt)} · {fmtTime(nextLive.scheduledAt)}</span>
                  </span>
                </div>
              )}

              <ul className="mt-5 space-y-2 border-t border-surface-dim pt-5 text-sm text-on-surface-variant">
                <li className="flex gap-2"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-success" />Recordings of every live class</li>
                <li className="flex gap-2"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-success" />Assignments with teacher feedback</li>
                <li className="flex gap-2"><Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-success" />Certificate when you finish</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_380px] gap-12 px-16 py-14 max-lg:grid-cols-1 max-lg:px-6">
        <div className="min-w-0 space-y-12">
          {course.outcomes?.length > 0 && (
            <section>
              <h2 className="font-display text-[28px] font-normal text-on-surface">What you will learn</h2>
              <ul className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 max-md:grid-cols-1">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex gap-2 text-[15px] text-on-surface">
                    <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    {o}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[28px] font-normal text-on-surface">Curriculum</h2>
              <span className="font-mono text-xs text-on-surface-variant">{lessons.length} lessons</span>
            </div>
            <ol className="mt-5 divide-y divide-surface-dim overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
              {lessons.map((l, i) => {
                const upcoming = l.scheduledAt && new Date(l.scheduledAt) > now
                return (
                  <li key={l._id} className="flex items-center gap-4 px-5 py-4">
                    <span className="w-6 font-mono text-xs text-outline tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    <span className="min-w-0 flex-1 truncate text-[15px] text-on-surface">{l.title}</span>
                    {upcoming && (
                      <span className="shrink-0 rounded-md bg-saffron-soft px-2 py-0.5 font-mono text-xs text-on-saffron">
                        Live {fmtDate(l.scheduledAt)}
                      </span>
                    )}
                    {l.preview ? (
                      <span className="shrink-0 text-xs text-primary">Preview</span>
                    ) : !isEnrolled && !isOwner ? (
                      <Lock size={14} strokeWidth={1.5} className="shrink-0 text-outline" aria-label="Locked" />
                    ) : null}
                  </li>
                )
              })}
            </ol>
          </section>

          {course.requirements?.length > 0 && (
            <section>
              <h2 className="font-display text-[28px] font-normal text-on-surface">Before you start</h2>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[15px] text-on-surface-variant">
                {course.requirements.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>
          )}

          {teacher.name && (
            <section className="rounded-2xl border border-surface-dim bg-surface-container-lowest p-6">
              <p className="text-sm text-on-surface-variant">Your teacher</p>
              <div className="mt-4 flex items-start gap-4">
                <Avatar src={teacher.avatar} name={teacher.name} size={64} />
                <div className="min-w-0">
                  <Link to={`/users/${teacher._id || teacher.id}`} className="text-lg font-medium text-on-surface hover:underline">{teacher.name}</Link>
                  {teacher.headline && <p className="text-[15px] text-on-surface-variant">{teacher.headline}</p>}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-on-surface-variant">
                    {teacher.location && <span className="flex items-center gap-1"><MapPin size={14} strokeWidth={1.5} />{teacher.location}</span>}
                    {teacher.languages?.length > 0 && <span className="flex items-center gap-1"><Languages size={14} strokeWidth={1.5} />{teacher.languages.join(', ')}</span>}
                  </div>
                </div>
              </div>
              {teacher.bio && <p className="mt-4 text-[15px] leading-[1.6] text-on-surface">{teacher.bio}</p>}
            </section>
          )}
        </div>
        <div className="max-lg:hidden" />
      </div>

      {related.length > 0 && (
        <section className="border-t border-surface-dim px-16 py-14 max-lg:px-6">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-display text-[28px] font-normal text-on-surface">More in {course.category.toLowerCase()}</h2>
            <div className="mt-6 grid grid-cols-4 gap-6 max-xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
              {related.map((c) => (
                <CourseCard key={c._id} course={c} saved={isSaved(c._id)} onToggleSave={onToggleSave} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default CourseDetail
