import { Bug, ChevronDown, Mail } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { PageHeader } from '../components/DashboardParts'
import { useAuthStore } from '../store/authStore'

const STUDENT_FAQS = [
  ['How do I enroll?', 'Open a course from Courses. Free courses have an Enroll for free button. Paid courses open checkout, where you pay by card, UPI or net banking and land straight in the course.'],
  ['Where do I see my next live class?', 'The dashboard shows the next class at the top. Schedule has a month calendar with every upcoming class across your courses.'],
  ['When can I join a live class?', 'The join button appears 15 minutes before the class starts, on the dashboard, in Schedule and inside the lesson.'],
  ['I missed a class. Is there a recording?', 'Yes. Once the class ends, the recording plays inside that lesson. The Recordings tab in the course lists them all.'],
  ['How does resume work?', 'Opening a course takes you to the first lesson you have not completed. Mark a lesson complete to move to the next one.'],
  ['How do I save a course for later?', 'Use the bookmark on any course card or the Save button on the course page. Saved courses are listed under Saved.'],
  ['Where are my receipts?', 'Purchases lists every payment with its reference number, method and date.'],
  ['How do I get a certificate?', 'Complete every lesson in a course. The certificate appears under Certificates, where you can print it or save it as PDF.'],
]

const TEACHER_FAQS = [
  ['How do I publish a course?', 'Create it from My courses, add lessons in the Curriculum tab, then submit it for review. An admin approves it before students can see it.'],
  ['How do I run a live class?', 'Add a lesson with a date, time and meeting link. Students see it in their calendar and get a join button 15 minutes before it starts.'],
  ['How do recordings work?', 'Add the recording link to the lesson after the class. It plays inside the lesson for enrolled students.'],
  ['Can I edit a course that is already live?', 'Yes. Your edits go to admin review and students keep seeing the current version until they are approved.'],
  ['How do I message my students?', 'Open the course and use Notify students. Every enrolled student gets the message as a notification.'],
]

const COMMON = [['How do I change my password?', 'Go to Settings. You need your current password to set a new one.']]

function HelpPage() {
  const role = useAuthStore((s) => s.user?.role)
  const faqs = [...(role === 'teacher' ? TEACHER_FAQS : STUDENT_FAQS), ...COMMON]

  return (
    <DashboardShell active="Help">
      <PageHeader title="Help" sub="Answers to the questions people ask most" />
      <div className="grid max-w-5xl grid-cols-[minmax(0,1fr)_280px] gap-6 max-lg:grid-cols-1">
        <section className="divide-y divide-surface-dim rounded-2xl border border-surface-dim bg-surface-container-lowest">
          {faqs.map(([q, a]) => (
            <details key={q} className="group px-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium text-on-surface [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown size={16} strokeWidth={1.5} className="shrink-0 text-on-surface-variant transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="pb-5 text-[15px] leading-[1.6] text-on-surface-variant">{a}</p>
            </details>
          ))}
        </section>

        <aside className="self-start rounded-2xl bg-ink p-6 text-white">
          <h2 className="text-base font-medium">Still stuck?</h2>
          <p className="mt-2 text-sm text-on-ink-variant">Write to us with what you were doing and what you expected to happen.</p>
          <div className="mt-5 flex flex-col gap-2">
            <a href="mailto:support@brainlaya.dev" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-saffron text-sm font-medium text-on-saffron">
              <Mail size={16} strokeWidth={1.5} /> Email support
            </a>
            <a href="https://github.com/tusharkr16/Brainlaya/issues" target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/20 text-sm hover:bg-white/10">
              <Bug size={16} strokeWidth={1.5} /> Report a bug
            </a>
          </div>
        </aside>
      </div>
    </DashboardShell>
  )
}

export default HelpPage
