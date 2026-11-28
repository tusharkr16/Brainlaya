import { useEffect, useState } from 'react'
import { Check, ExternalLink, Lock, PlayCircle, Radio, Video } from 'lucide-react'
import { useCourse } from '../api/courses'
import { useLessons, useCompleteLesson } from '../api/lessons'
import { isVideoFile, mediaUrl } from '../lib/media'
import { LoadingState, ErrorState, EmptyState } from './StateViews'

const OPENS_BEFORE_MS = 15 * 60000

function countdown(ms) {
  const s = Math.ceil(ms / 1000)
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m ${s % 60}s`
}

// Join button unlocks 15 minutes before the class and ticks down until then.
function JoinButton({ meetingLink, scheduledAt }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const start = new Date(scheduledAt).getTime()
  const remaining = start - OPENS_BEFORE_MS - now
  if (remaining <= 0) {
    return (
      <a href={meetingLink} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg bg-saffron px-4 text-sm font-medium text-on-saffron">
        <Radio size={16} strokeWidth={1.5} aria-hidden="true" /> Join live class <ExternalLink size={14} strokeWidth={1.5} aria-hidden="true" />
      </a>
    )
  }
  return (
    <div className="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-dim bg-surface px-4 text-sm text-on-surface-variant">
      <Lock size={14} strokeWidth={1.5} aria-hidden="true" />
      Join opens in <span className="font-mono tabular-nums text-on-surface">{countdown(remaining)}</span>
    </div>
  )
}

function Media({ lesson, poster }) {
  const url = lesson.recordingLink || lesson.videoLink
  if (url && isVideoFile(url)) {
    return <video key={url} src={url} poster={poster} controls preload="metadata" className="aspect-video w-full rounded-2xl bg-black" />
  }
  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl bg-ink text-on-ink hover:bg-ink-soft">
        <PlayCircle size={40} strokeWidth={1.25} aria-hidden="true" />
        <span className="text-sm">Open video in a new tab</span>
      </a>
    )
  }
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl bg-ink px-6 text-center text-on-ink">
      <Video size={36} strokeWidth={1.25} aria-hidden="true" />
      <span className="text-sm text-on-ink-variant">
        {lesson.scheduledAt ? `Live class on ${new Date(lesson.scheduledAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}. The recording appears here afterwards.` : 'Reading lesson'}
      </span>
    </div>
  )
}

// Shared by the student's "My learning" page and the teacher's read-only preview.
function LessonPlayer({ courseId, readOnly = false }) {
  const { data: courseData } = useCourse(courseId)
  const { data, isPending, isError, error, refetch } = useLessons(courseId)
  const completeLesson = useCompleteLesson(courseId)
  const [selectedId, setSelectedId] = useState(null)

  const course = courseData?.data
  const lessons = data?.data || []
  const completedCount = lessons.filter((l) => l.completed).length
  const progress = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0
  // Resume: open on the first unfinished lesson unless the student picked one.
  const current = lessons.find((l) => l._id === selectedId) || lessons.find((l) => !l.completed) || lessons[0]
  const index = lessons.indexOf(current)
  const nextLesson = lessons[index + 1]

  const completeAndNext = () => {
    if (!current.completed) completeLesson.mutate(current._id)
    if (nextLesson) setSelectedId(nextLesson._id)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] leading-[1.15] font-normal tracking-[-0.01em] text-on-surface">{course?.title || 'Course'}</h1>
          {readOnly ? (
            <p className="mt-2 text-sm text-on-surface-variant">Preview of what an enrolled student sees</p>
          ) : (
            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 w-56 overflow-hidden rounded-full bg-surface-container-high">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                {completedCount}/{lessons.length} lessons · {progress}%
              </span>
            </div>
          )}
        </div>
      </div>

      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}

      {!isPending && !isError && lessons.length === 0 && <EmptyState title="No lessons published yet" description="Check back soon" />}

      {!isPending && !isError && current && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section className="min-w-0">
            <Media lesson={current} poster={mediaUrl(course?.thumbnail)} />
            <div className="mt-5 rounded-2xl border border-surface-dim bg-surface-container-lowest p-6">
              <p className="font-mono text-xs text-outline">Lesson {String(index + 1).padStart(2, '0')}</p>
              <h2 className="mt-1 text-xl font-medium text-on-surface">{current.title}</h2>
              {current.content && <p className="mt-3 text-[15px] leading-[1.6] whitespace-pre-line text-on-surface-variant">{current.content}</p>}

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {current.meetingLink && current.scheduledAt && new Date(current.scheduledAt) > Date.now() - 2 * 3600000 && (
                  <JoinButton meetingLink={current.meetingLink} scheduledAt={current.scheduledAt} />
                )}
                {!readOnly && (
                  <button
                    type="button"
                    onClick={completeAndNext}
                    disabled={completeLesson.isPending || (current.completed && !nextLesson)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
                  >
                    <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                    {current.completed ? (nextLesson ? 'Next lesson' : 'Completed') : nextLesson ? 'Mark complete and continue' : 'Mark complete'}
                  </button>
                )}
              </div>
              {!readOnly && completeLesson.error && <p role="alert" className="mt-3 text-sm text-error">{completeLesson.error.message}</p>}
            </div>
          </section>

          <aside className="self-start overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
            <p className="border-b border-surface-dim px-5 py-4 text-base font-medium text-on-surface">Lessons</p>
            <ol className="max-h-[560px] overflow-y-auto">
              {lessons.map((l, i) => {
                const active = l._id === current._id
                const upcoming = l.scheduledAt && new Date(l.scheduledAt) > Date.now()
                return (
                  <li key={l._id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(l._id)}
                      aria-current={active ? 'true' : undefined}
                      className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors ${active ? 'bg-accent-design' : 'hover:bg-surface'}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] ${
                          l.completed ? 'bg-success text-white' : active ? 'bg-primary text-white' : 'border border-surface-dim font-mono text-on-surface-variant'
                        }`}
                      >
                        {l.completed ? <Check size={14} strokeWidth={2} /> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm ${active ? 'font-medium text-on-surface' : 'text-on-surface'}`}>{l.title}</span>
                        {upcoming && (
                          <span className="font-mono text-[11px] text-on-saffron">
                            Live {new Date(l.scheduledAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                        {l.recordingLink && <span className="text-[11px] text-on-surface-variant">Recording</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </aside>
        </div>
      )}
    </div>
  )
}

export default LessonPlayer
