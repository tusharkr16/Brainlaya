import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { PageHeader, Stat, StatRow } from '../components/DashboardParts'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { CategoryTag } from '../components/CourseCard'
import { useMyPayments } from '../api/payments'

const METHOD = { card: 'Card', upi: 'UPI', netbanking: 'Net banking' }

function StudentPurchases() {
  const { data, isPending, isError, error, refetch } = useMyPayments()
  const payments = data?.data || []
  const total = payments.reduce((s, p) => s + p.amount, 0)

  return (
    <DashboardShell active="Purchases">
      <PageHeader title="Purchases" sub="Receipts for every course you bought" />
      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}
      {!isPending && !isError && (
        <>
          <StatRow>
            <Stat label="Courses bought" value={payments.length} />
            <Stat label="Total spent" value={`$${total.toLocaleString()}`} />
            <Stat label="Last purchase" value={payments[0] ? new Date(payments[0].createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '–'} />
          </StatRow>
          {payments.length === 0 ? (
            <EmptyState title="No purchases yet" description="Free courses don't appear here" />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-surface-dim bg-surface-container-lowest">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-surface-dim text-on-surface-variant">
                    <th className="px-6 py-3 font-normal">Course</th>
                    <th className="px-6 py-3 font-normal">Date</th>
                    <th className="px-6 py-3 font-normal">Method</th>
                    <th className="px-6 py-3 font-normal">Reference</th>
                    <th className="px-6 py-3 text-right font-normal">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-dim">
                  {payments.map((p) => (
                    <tr key={p._id}>
                      <td className="px-6 py-4">
                        <Link to={`/student/courses/${p.courseId?._id}`} className="font-medium text-on-surface hover:underline">{p.courseId?.title}</Link>
                        <div className="mt-1"><CategoryTag category={p.courseId?.category} /></div>
                      </td>
                      <td className="px-6 py-4 text-on-surface-variant">{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-on-surface-variant">{METHOD[p.method]}</td>
                      <td className="px-6 py-4 font-mono text-xs text-on-surface-variant">{p.reference}</td>
                      <td className="px-6 py-4 text-right font-mono tabular-nums">
                        ${p.amount}
                        <span className="ml-2 rounded bg-green-50 px-1.5 py-0.5 font-sans text-xs text-success">Paid</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  )
}

export default StudentPurchases
