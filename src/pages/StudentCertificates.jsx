import { Link } from 'react-router-dom'
import { Award, Printer } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { useMyEnrollments } from '../api/enrollments'
import { useAuthStore } from '../store/authStore'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { PageHeader, btnPrimary } from '../components/DashboardParts'

const esc = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// Opens the certificate alone in a new window so the browser can print it or save it as PDF.
function printCertificate({ name, course, teacher, date, id }) {
  const w = window.open('', '_blank', 'width=1100,height=800')
  if (!w) return
  w.document.write(`<!doctype html><title>Certificate – ${esc(course)}</title>
<style>
@page{size:A4 landscape;margin:0}body{margin:0;font-family:Georgia,serif;background:#f3efe6;color:#13203f}
.c{box-sizing:border-box;width:297mm;height:210mm;padding:22mm;border:10mm solid #13203f;display:flex;flex-direction:column;justify-content:space-between}
.k{font:14px ui-monospace,monospace;letter-spacing:.04em;color:#57524a}h1{font-weight:400;font-size:56px;margin:8mm 0 0}
.n{font-size:40px;border-bottom:1px solid #13203f;display:inline-block;padding-bottom:4px}.r{display:flex;justify-content:space-between;align-items:flex-end;font-size:16px}
</style><div class="c"><div><div class="k">Brainlaya · Certificate of completion</div><h1>${esc(course)}</h1></div>
<div><div class="k">Awarded to</div><div class="n">${esc(name)}</div></div>
<div class="r"><div>Taught by ${esc(teacher)}<br><span class="k">${esc(date)}</span></div><div class="k">ID ${esc(id)}</div></div></div>
<script>window.onload=()=>window.print()</script>`)
  w.document.close()
}

function StudentCertificates() {
  const user = useAuthStore((s) => s.user)
  const { data, isPending, isError, error, refetch } = useMyEnrollments()
  const completed = (data?.data || []).filter((e) => e.progress === 100)

  return (
    <DashboardShell active="Certificates">
      <PageHeader title="Certificates" sub="Finish every lesson in a course to earn its certificate" />
      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}
      {!isPending && !isError && completed.length === 0 && (
        <EmptyState
          title="No certificates yet"
          description="Complete all lessons in a course and the certificate appears here"
          action={<Link to="/student/courses" className={btnPrimary}>Continue learning</Link>}
        />
      )}

      <div className="grid grid-cols-2 gap-6 max-lg:grid-cols-1">
        {completed.map((e) => {
          const cert = {
            name: user?.name,
            course: e.course.title,
            teacher: e.course.teacherId?.name || 'your teacher',
            date: new Date(e.enrolledAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }),
            id: `BL-${e.enrollmentId.slice(-8).toUpperCase()}`,
          }
          return (
            <article key={e.enrollmentId} className="overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
              <div className="m-4 flex aspect-[297/170] flex-col justify-between border-[6px] border-ink bg-surface p-6 text-ink">
                <div className="flex items-start justify-between">
                  <p className="font-mono text-[11px] text-on-surface-variant">Brainlaya · Certificate of completion</p>
                  <Award size={22} strokeWidth={1.25} className="text-saffron" aria-hidden="true" />
                </div>
                <p className="font-display text-[26px] leading-[1.15]">{cert.course}</p>
                <div className="flex items-end justify-between text-sm">
                  <div>
                    <p className="font-mono text-[11px] text-on-surface-variant">Awarded to</p>
                    <p className="font-display text-xl">{cert.name}</p>
                  </div>
                  <p className="font-mono text-[11px] text-on-surface-variant">{cert.id}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-surface-dim px-5 py-3">
                <p className="text-sm text-on-surface-variant">{cert.date}</p>
                <button type="button" onClick={() => printCertificate(cert)} className="inline-flex h-9 items-center gap-2 rounded-lg border border-surface-dim px-3 text-sm text-on-surface hover:bg-surface-container-low">
                  <Printer size={16} strokeWidth={1.5} aria-hidden="true" /> Print or save PDF
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </DashboardShell>
  )
}

export default StudentCertificates
