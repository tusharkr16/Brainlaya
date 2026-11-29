import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const PROGRAMS = [
  {
    slug: 'academic-live',
    title: 'Academic live',
    body: 'Real-time classes with certified teachers, following your school and college curriculum',
  },
  {
    slug: 'applied-academic-learning',
    title: 'Applied academic learning',
    body: 'Project-based work that ties theory to real academic outcomes',
  },
  {
    slug: 'professional-learning',
    title: 'Professional learning',
    body: 'Programs that build job-ready skills for your career',
  },
  {
    slug: 'self-paced-learning',
    title: 'Self-paced learning',
    body: 'Recorded lessons and resources you can work through on your own schedule',
  },
  {
    slug: 'other-learning',
    title: 'Other learning',
    body: 'Hobby courses, workshops and skills outside the core tracks',
  },
]

function Programs() {
  return (
    <section className="bg-ink px-16 py-24 max-lg:px-6 max-lg:py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-20 max-lg:grid-cols-1 max-lg:gap-10">
        <div>
          <h2 className="font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-white max-lg:text-[32px]">
            Five ways to learn
          </h2>
          <p className="mt-4 max-w-sm text-lg leading-[1.6] text-on-ink-variant">
            Pick the format that fits how you study. Every course belongs to one of them
          </p>
        </div>

        <ol className="border-t border-white/15">
          {PROGRAMS.map(({ slug, title, body }, i) => (
            <li key={slug} className="border-b border-white/15">
              <Link
                to="/courses"
                className="group grid grid-cols-[40px_minmax(0,1fr)_16px] items-baseline gap-4 px-2 py-6 transition-colors hover:bg-ink-soft"
              >
                <span className="font-mono text-sm text-saffron tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <span className="block text-lg font-medium text-white">{title}</span>
                  <span className="mt-1 block text-[15px] leading-[1.5] text-on-ink-variant">{body}</span>
                </span>
                <ArrowRight
                  size={16}
                  strokeWidth={1.5}
                  className="self-center text-on-ink-variant transition-colors group-hover:text-white"
                />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Programs
