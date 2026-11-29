import { Video, NotebookPen, ClipboardCheck, Award } from 'lucide-react'

const FEATURES = [
  {
    icon: Video,
    tint: '#fbead0', ink: '#4a2c00',
    title: 'Live sessions',
    body: 'Scheduled classes with your teacher, joined from your dashboard when the session starts',
  },
  {
    icon: NotebookPen,
    tint: '#dbe4fb', ink: '#1e3a8a',
    title: 'Recordings and notes',
    body: 'Missed a class? Watch the recording and read the notes your teacher left',
  },
  {
    icon: ClipboardCheck,
    tint: '#d5efe3', ink: '#065f46',
    title: 'Assignments',
    body: 'Teachers set work inside each course, so you practise what you just learned',
  },
  {
    icon: Award,
    tint: '#f9dceb', ink: '#9d174d',
    title: 'Certificates',
    body: 'Finish a course and get a certificate you can keep and share',
  },
]

function WhyChoose() {
  return (
    <section className="bg-surface px-16 py-24 max-lg:px-6 max-lg:py-16">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface max-lg:text-[32px]">
          What comes with every course
        </h2>

        <div className="mt-12 grid grid-cols-4 gap-px overflow-hidden rounded-2xl border border-surface-dim bg-surface-dim max-lg:grid-cols-2 max-sm:grid-cols-1">
          {FEATURES.map(({ icon: Icon, tint, ink, title, body }) => (
            <div key={title} className="bg-surface-container-lowest p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: tint, color: ink }}>
                <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-lg font-medium text-on-surface">{title}</h3>
              <p className="mt-2 text-[15px] leading-[1.5] text-on-surface-variant">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyChoose
