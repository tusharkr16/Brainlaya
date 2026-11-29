import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import Histogram from '../components/charts/Histogram'
import LineChart from '../components/charts/LineChart'
import PieChart from '../components/charts/PieChart'
import { SEQUENTIAL_GREEN, CATEGORICAL_COLORS } from '../components/charts/chartUtils'
import { useAdminStats, useAuditLog, useAdminUsers } from '../api/admin'
import { LoadingState, ErrorState } from '../components/StateViews'
import { STATUS_BADGE } from '../lib/constants'
import { activityLabel } from '../lib/audit'
import { Plus } from 'lucide-react'
import Avatar from '../components/Avatar'
import { timeAgo, Panel, Stat, StatRow, PageHeader, btnPrimary, btnQuiet } from '../components/DashboardParts'


function Section({ title, description, children }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-[28px] leading-[1.15] font-normal tracking-[-0.01em] text-on-surface">{title}</h2>
      {description && <p className="mt-1 text-[15px] text-on-surface-variant">{description}</p>}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">{children}</div>
    </section>
  )
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-2xl border border-surface-dim bg-surface-container-lowest p-6">
      <h3 className="mb-6 text-base font-medium text-on-surface">{title}</h3>
      {children}
    </div>
  )
}

const ENROLLMENT_STATUS_LABEL = { enrolled: 'Enrolled', dropped: 'Dropped' }

// Two independently-sampled daily series (new enrollments, lesson completions)
// may each be missing dates the other has — align them onto one shared,
// sorted date axis (0 where a series has no activity that day) before charting.
function mergeDailyTrends(a, b) {
  const dates = Array.from(new Set([...a.map((x) => x.date), ...b.map((x) => x.date)])).sort()
  const aMap = Object.fromEntries(a.map((x) => [x.date, x.count]))
  const bMap = Object.fromEntries(b.map((x) => [x.date, x.count]))
  return {
    labels: dates.map((d) => d.slice(5)),
    aValues: dates.map((d) => aMap[d] || 0),
    bValues: dates.map((d) => bMap[d] || 0),
  }
}

function monthLabel(monthStr) {
  return new Date(`${monthStr}-01T00:00:00`).toLocaleString('default', { month: 'short' })
}

function AdminDashboard() {
  const { data, isPending, isError, error, refetch } = useAdminStats()
  const { data: activityData } = useAuditLog({ page: 1, limit: 6 })
  const { data: usersData } = useAdminUsers({ page: 1, limit: 5 })

  const activity = activityData?.data || []
  const recentUsers = usersData?.data || []

  return (
    <DashboardShell active="Dashboard">
      <PageHeader title={new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}>
        <Link to="/admin/courses/pending" className={btnQuiet}>Approval queue</Link>
        <Link to="/admin/users" className={btnPrimary}>
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
          Add user
        </Link>
      </PageHeader>

      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}

      {!isPending && !isError && (
        <>
          <StatRow>
            <Stat label="Users" value={data.data.totalUsers.toLocaleString()} />
            <Stat label="Awaiting approval" value={(data.data.coursesByStatus.pending_approval || 0).toLocaleString()} />
            <Stat label="Approved courses" value={(data.data.coursesByStatus.approved || 0).toLocaleString()} />
            <Stat label="Revenue" value={`$${data.data.revenue.total.toLocaleString()}`} />
          </StatRow>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <Panel title="New users" link={{ to: '/admin/users', label: 'All users' }}>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-surface-dim text-sm text-on-surface-variant">
                      <th className="pb-3 font-normal">Name</th>
                      <th className="pb-3 font-normal">Email</th>
                      <th className="pb-3 font-normal">Role</th>
                      <th className="pb-3 font-normal">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-dim">
                    {recentUsers.map((u) => (
                      <tr key={u._id} className="text-sm">
                        <td className="py-3 pr-4"><span className="flex items-center gap-3 font-medium text-on-surface"><Avatar src={u.avatar} name={u.name} size={28} />{u.name}</span></td>
                        <td className="py-3 pr-4 text-on-surface-variant">{u.email}</td>
                        <td className="py-3 pr-4 text-on-surface-variant capitalize">{u.role}</td>
                        <td className="py-3">
                          <span className="inline-flex items-center gap-2 text-on-surface-variant">
                            <span className={`h-1.5 w-1.5 rounded-full ${u.status === 'active' ? 'bg-brand-green' : 'bg-error'}`} />
                            {u.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {recentUsers.length === 0 && <p className="pt-4 text-sm text-on-surface-variant">No users yet</p>}
              </div>
            </Panel>

            <div className="flex flex-col gap-6">
              <Panel title="Courses by status">
                {(() => {
                  const rows = Object.entries(STATUS_BADGE).map(([key, meta]) => ({ label: meta.label, value: data.data.coursesByStatus[key] || 0 }))
                  const max = Math.max(1, ...rows.map((r) => r.value))
                  return (
                    <ul className="flex flex-col gap-3">
                      {rows.map((r) => (
                        <li key={r.label} className="grid grid-cols-[110px_minmax(0,1fr)_40px] items-center gap-3 text-sm">
                          <span className="text-on-surface-variant">{r.label}</span>
                          <span className="h-1 overflow-hidden rounded-full bg-surface-container-high">
                            <span className="block h-full rounded-full bg-primary" style={{ width: `${(r.value / max) * 100}%` }} />
                          </span>
                          <span className="text-right font-mono text-xs text-on-surface tabular-nums">{r.value}</span>
                        </li>
                      ))}
                    </ul>
                  )
                })()}
              </Panel>

              <Panel title="Admin activity" className="flex-1">
                {activity.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">No admin actions yet</p>
                ) : (
                  <ul className="flex flex-col gap-4">
                    {activity.map((entry) => (
                      <li key={entry._id} className="min-w-0">
                        <p className="text-sm leading-[1.45] text-on-surface">{activityLabel(entry)}</p>
                        <p className="mt-0.5 font-mono text-xs text-outline">
                          {entry.actorId?.name ? `${entry.actorId.name} · ` : ''}
                          {timeAgo(entry.timestamp)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>

          <Section title="Students" description="Enrollment and lesson activity across the platform">
            <ChartCard title="Activity, last 30 days">
              {(() => {
                const { labels, aValues, bValues } = mergeDailyTrends(data.data.enrollmentTrend, data.data.engagementTrend)
                return labels.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">No enrollment or lesson activity in the last 30 days</p>
                ) : (
                  <LineChart
                    labels={labels}
                    series={[
                      { name: 'New enrollments', color: CATEGORICAL_COLORS[0], values: aValues },
                      { name: 'Lessons completed', color: CATEGORICAL_COLORS[1], values: bValues },
                    ]}
                  />
                )
              })()}
            </ChartCard>
            <ChartCard title="Enrollment status">
              <PieChart
                data={data.data.enrollmentsByStatus.map((e) => ({
                  label: ENROLLMENT_STATUS_LABEL[e.status] || e.status,
                  value: e.count,
                }))}
              />
            </ChartCard>
          </Section>

          <Section title="Teachers" description="Who drives enrollments, and how much they teach">
            <ChartCard title="Top teachers by enrollments">
              {data.data.topTeachers.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No approved courses with enrollments yet</p>
              ) : (
                <Histogram data={data.data.topTeachers.map((t) => ({ label: t.name, value: t.totalEnrollments }))} />
              )}
            </ChartCard>
            <ChartCard title="Active courses per teacher, top 5">
              {data.data.topTeachers.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No approved courses yet</p>
              ) : (
                <Histogram data={data.data.topTeachers.map((t) => ({ label: t.name, value: t.courseCount }))} />
              )}
            </ChartCard>
          </Section>

          <Section
            title="Revenue"
            description="Totals of recorded payments. Checkout is a demo, so no real money is involved"
          >
            <ChartCard title="Revenue by category">
              <PieChart
                data={data.data.revenue.byCategory.map((c) => ({ label: c.category, value: c.revenue }))}
                valueFormatter={(v) => `$${v.toLocaleString()}`}
              />
            </ChartCard>
            <ChartCard title="Monthly revenue, last 6 months">
              {data.data.revenue.monthly.length === 0 ? (
                <p className="text-sm text-on-surface-variant">No paid enrollments yet</p>
              ) : (
                <Histogram
                  color={SEQUENTIAL_GREEN}
                  valueFormatter={(v) => `$${v.toLocaleString()}`}
                  data={data.data.revenue.monthly.map((m) => ({ label: monthLabel(m.month), value: m.revenue }))}
                />
              )}
            </ChartCard>
          </Section>
        </>
      )}
    </DashboardShell>
  )
}

export default AdminDashboard
