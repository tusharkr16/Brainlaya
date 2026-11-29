import { useState } from 'react'
import { BookOpen, UserRound } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { PageHeader } from '../components/DashboardParts'
import { useAuditLog } from '../api/admin'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { activityLabel } from '../lib/audit'

const dayLabel = (d) => d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

function AdminAuditLog() {
  const [page, setPage] = useState(1)
  const { data, isPending, isError, error, refetch } = useAuditLog({ page, limit: 30 })
  const entries = data?.data || []
  const meta = data?.meta

  const days = []
  entries.forEach((e) => {
    const label = dayLabel(new Date(e.timestamp))
    if (days.at(-1)?.label !== label) days.push({ label, items: [] })
    days.at(-1).items.push(e)
  })

  return (
    <DashboardShell active="Audit Log">
      <PageHeader title="Audit log" sub={meta ? `${meta.total} admin actions recorded` : 'Every admin action, newest first'} />
      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}
      {!isPending && !isError && entries.length === 0 && <EmptyState title="No admin actions recorded yet" />}

      <div className="max-w-3xl space-y-8">
        {days.map((day) => (
          <section key={day.label}>
            <h2 className="mb-3 text-sm text-on-surface-variant">{day.label}</h2>
            <ol className="divide-y divide-surface-dim overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
              {day.items.map((e) => {
                const Icon = e.targetType === 'Course' ? BookOpen : UserRound
                return (
                  <li key={e._id} className="flex items-start gap-4 px-5 py-4">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant">
                      <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-on-surface">{activityLabel(e)}</p>
                      <p className="mt-0.5 text-xs text-on-surface-variant">by {e.actorId?.name || 'unknown admin'}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-outline tabular-nums">
                      {new Date(e.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="mt-8 flex items-center gap-3 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-9 rounded-lg border border-surface-dim bg-surface-container-lowest px-4 disabled:opacity-40">Newer</button>
          <span className="font-mono text-xs text-on-surface-variant">{meta.page} / {meta.totalPages}</span>
          <button type="button" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)} className="h-9 rounded-lg border border-surface-dim bg-surface-container-lowest px-4 disabled:opacity-40">Older</button>
        </div>
      )}
    </DashboardShell>
  )
}

export default AdminAuditLog
