const STEPS = [
  {
    title: 'Find a course',
    body: 'Browse by subject or format and read who teaches it before you enroll',
  },
  {
    title: 'Learn on your schedule',
    body: 'Join live sessions, watch recordings and work through lessons on any device',
  },
  {
    title: 'Get your certificate',
    body: 'Complete the lessons and assignments to earn a certificate for the course',
  },
]

function Journey() {
  return (
    <section className="border-t border-surface-dim bg-surface px-16 py-24 max-lg:px-6 max-lg:py-16">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface max-lg:text-[32px]">
          How it works
        </h2>

        <ol className="mt-12 grid grid-cols-3 gap-8 max-md:grid-cols-1">
          {STEPS.map(({ title, body }, i) => (
            <li key={title} className="border-t border-on-surface/15 pt-6">
              <span className="font-mono text-sm text-outline tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-4 text-lg font-medium text-on-surface">{title}</h3>
              <p className="mt-2 max-w-xs text-[15px] leading-[1.5] text-on-surface-variant">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Journey
