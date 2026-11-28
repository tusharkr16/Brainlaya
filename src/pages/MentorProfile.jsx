import { Link, useParams } from 'react-router-dom'
import { Clock, Languages, Mail, MapPin } from 'lucide-react'
import { useTeacherProfile } from '../api/users'
import { LoadingState, ErrorState } from '../components/StateViews'
import Avatar from '../components/Avatar'
import CourseCard from '../components/CourseCard'

function MentorProfile() {
  const { id } = useParams()
  const { data, isPending, isError, error, refetch } = useTeacherProfile(id)

  if (isPending) return <div className="mx-auto max-w-5xl px-8 py-16"><LoadingState /></div>
  if (isError) return <div className="mx-auto max-w-5xl px-8 py-16"><ErrorState message={error.message} onRetry={refetch} /></div>

  const t = data.data
  const courses = (t.courses || []).map((c) => ({ ...c, teacherId: { name: t.name, avatar: t.avatar } }))

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-ink px-16 pt-12 pb-14 max-lg:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-8">
          <Avatar src={t.avatar} name={t.name} size={112} className="ring-4 ring-ink-soft" />
          <div className="min-w-0 flex-1">
            <Link to="/mentors" className="text-sm text-on-ink-variant hover:text-white">Teachers</Link>
            <h1 className="mt-2 font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-white max-lg:text-[32px]">{t.name}</h1>
            {t.headline && <p className="mt-2 text-lg text-on-ink">{t.headline}</p>}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-on-ink-variant">
              {t.location && <span className="flex items-center gap-1.5"><MapPin size={16} strokeWidth={1.5} />{t.location}</span>}
              {t.languages?.length > 0 && <span className="flex items-center gap-1.5"><Languages size={16} strokeWidth={1.5} />{t.languages.join(', ')}</span>}
              <span>{courses.length} {courses.length === 1 ? 'course' : 'courses'}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_300px] gap-10 px-16 py-12 max-lg:grid-cols-1 max-lg:px-6">
        <div className="min-w-0 space-y-12">
          {t.bio && (
            <section>
              <h2 className="font-display text-[28px] font-normal text-on-surface">About</h2>
              <p className="mt-4 text-[17px] leading-[1.65] whitespace-pre-line text-on-surface">{t.bio}</p>
              {t.subjects?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {t.subjects.map((s) => (
                    <span key={s} className="rounded-md bg-surface-container-low px-2.5 py-1 text-sm text-on-surface-variant">{s}</span>
                  ))}
                </div>
              )}
            </section>
          )}

          {courses.length > 0 && (
            <section>
              <h2 className="font-display text-[28px] font-normal text-on-surface">Courses</h2>
              <div className="mt-5 grid grid-cols-2 gap-6 max-sm:grid-cols-1">
                {courses.map((c) => <CourseCard key={c._id} course={c} />)}
              </div>
            </section>
          )}

          {t.teachingExperience?.length > 0 && (
            <section>
              <h2 className="font-display text-[28px] font-normal text-on-surface">Experience</h2>
              <ol className="mt-5 border-l border-surface-dim">
                {t.teachingExperience.map((e, i) => (
                  <li key={i} className="relative pb-6 pl-6 last:pb-0">
                    <span className={`absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-saffron' : 'bg-surface-dim'}`} />
                    <p className="font-medium text-on-surface">{e.title} · {e.place}</p>
                    <p className="font-mono text-xs text-on-surface-variant">{e.period}</p>
                    {e.description && <p className="mt-1 text-[15px] text-on-surface-variant">{e.description}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="space-y-4 self-start lg:sticky lg:top-24">
          {t.sessionRate != null && (
            <div className="rounded-2xl border border-surface-dim bg-surface-container-lowest p-6">
              <p className="text-sm text-on-surface-variant">One-to-one sessions</p>
              <p className="mt-1 font-display text-[36px] leading-none text-on-surface">
                ${t.sessionRate}<span className="font-sans text-base text-on-surface-variant"> /hr</span>
              </p>
              {t.availability && (
                <p className="mt-4 flex gap-2 text-sm text-on-surface-variant">
                  <Clock size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                  {t.availability}
                </p>
              )}
            </div>
          )}
          {t.email && (
            <a href={`mailto:${t.email}`} className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary-hover">
              <Mail size={16} strokeWidth={1.5} /> Email {t.name.split(' ')[0]}
            </a>
          )}
        </aside>
      </div>
    </div>
  )
}

export default MentorProfile
