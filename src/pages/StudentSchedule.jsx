import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Video } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { PageHeader, Panel } from '../components/DashboardParts'
import { useUpcomingSessions } from '../api/enrollments'
import { LoadingState, ErrorState } from '../components/StateViews'
import { categoryStyle } from '../lib/constants'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
const fmtTime = (d) => d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })

function countdown(date) {
  const ms = date - Date.now()
  if (ms <= 15 * 60000) return 'Starting now'
  const h = Math.floor(ms / 3600000)
  if (h >= 24) return `in ${Math.floor(h / 24)} days`
  return h > 0 ? `in ${h}h ${Math.floor((ms % 3600000) / 60000)}m` : `in ${Math.floor(ms / 60000)}m`
}

// Monday-first grid of 6 weeks covering the month.
function monthGrid(year, month) {
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - ((first.getDay() + 6) % 7))
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
}

function StudentSchedule() {
  const { data, isPending, isError, error, refetch } = useUpcomingSessions()
  const today = new Date()
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [selected, setSelected] = useState(dayKey(today))

  const sessions = (data?.data || []).map((s) => ({ ...s, date: new Date(s.scheduledAt) }))
  const byDay = {}
  sessions.forEach((s) => (byDay[dayKey(s.date)] ||= []).push(s))
  const days = monthGrid(cursor.y, cursor.m)
  const monthLabel = new Date(cursor.y, cursor.m).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const shift = (n) => setCursor(({ y, m }) => ({ y: m + n < 0 ? y - 1 : m + n > 11 ? y + 1 : y, m: (m + n + 12) % 12 }))
  const selectedSessions = byDay[selected] || []

  return (
    <DashboardShell active="Schedule">
      <PageHeader title="Schedule" sub={`${sessions.length} upcoming live ${sessions.length === 1 ? 'class' : 'classes'} across your courses`} />
      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}
      {!isPending && !isError && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-2xl border border-surface-dim bg-surface-container-lowest p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[24px] font-normal text-on-surface">{monthLabel}</h2>
              <div className="flex gap-1">
                <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-dim hover:bg-surface-container-low">
                  <ChevronLeft size={16} strokeWidth={1.5} />
                </button>
                <button type="button" onClick={() => { setCursor({ y: today.getFullYear(), m: today.getMonth() }); setSelected(dayKey(today)) }} className="h-9 rounded-lg border border-surface-dim px-3 text-sm hover:bg-surface-container-low">
                  Today
                </button>
                <button type="button" aria-label="Next month" onClick={() => shift(1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-dim hover:bg-surface-container-low">
                  <ChevronRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-surface-dim bg-surface-dim">
              {WEEKDAYS.map((d) => (
                <div key={d} className="bg-surface-container-low px-2 py-2 text-xs text-on-surface-variant">{d}</div>
              ))}
              {days.map((d) => {
                const key = dayKey(d)
                const list = byDay[key] || []
                const inMonth = d.getMonth() === cursor.m
                const isToday = key === dayKey(today)
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelected(key)}
                    aria-pressed={selected === key}
                    className={`flex min-h-[96px] flex-col gap-1 p-1.5 text-left transition-colors max-md:min-h-[56px] ${
                      selected === key ? 'bg-accent-design' : 'bg-surface-container-lowest hover:bg-surface'
                    }`}
                  >
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs tabular-nums ${isToday ? 'bg-primary text-white' : inMonth ? 'text-on-surface' : 'text-outline/60'}`}>
                      {d.getDate()}
                    </span>
                    {list.slice(0, 2).map((s) => {
                      const c = categoryStyle(s.courseId?.category)
                      return (
                        <span key={s._id} className="truncate rounded px-1.5 py-0.5 text-[11px] max-md:hidden" style={{ background: c.tint, color: c.text }}>
                          {fmtTime(s.date)} {s.courseId?.title}
                        </span>
                      )
                    })}
                    {list.length > 2 && <span className="px-1 text-[11px] text-on-surface-variant max-md:hidden">+{list.length - 2} more</span>}
                    {list.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-saffron md:hidden" />}
                  </button>
                )
              })}
            </div>
          </section>

          <div className="flex flex-col gap-6">
            <Panel title={new Date(selected.split('-')[0], selected.split('-')[1], selected.split('-')[2]).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}>
              {selectedSessions.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No live classes this day</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {selectedSessions.map((s) => <SessionRow key={s._id} s={s} />)}
                </ul>
              )}
            </Panel>
            <Panel title="Coming up">
              {sessions.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No live classes scheduled. <Link to="/courses" className="text-primary hover:underline">Find a course</Link></p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {sessions.slice(0, 5).map((s) => <SessionRow key={s._id} s={s} withDate />)}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

function SessionRow({ s, withDate }) {
  const soon = s.date - Date.now() < 15 * 60000
  return (
    <li className="rounded-xl border border-surface-dim p-3">
      <div className="flex items-start gap-3">
        <Video size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-on-surface">{s.title}</p>
          <Link to={`/student/courses/${s.courseId?._id}`} className="block truncate text-sm text-on-surface-variant hover:underline">{s.courseId?.title}</Link>
          <p className="mt-1 font-mono text-xs text-outline tabular-nums">
            {withDate && `${s.date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · `}
            {fmtTime(s.date)} · {countdown(s.date)}
          </p>
        </div>
      </div>
      {s.meetingLink &&
        (soon ? (
          <a href={s.meetingLink} target="_blank" rel="noopener noreferrer" className="mt-3 flex h-9 items-center justify-center rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary-hover">
            Join class
          </a>
        ) : (
          <p className="mt-3 text-xs text-on-surface-variant">Join button appears 15 minutes before the class</p>
        ))}
    </li>
  )
}

export default StudentSchedule
