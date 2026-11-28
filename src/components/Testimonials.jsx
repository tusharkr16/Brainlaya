import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const TESTIMONIALS = [
  {
    quote: 'The quality of instructors at Brainlaya is unmatched. I transitioned from a marketing role to a Junior Developer in just 6 months thanks to their structured curriculum.',
    name: 'Jessica Thompson',
    role: 'Frontend developer',
    avatar: 'https://avatars.githubusercontent.com/u/16860528',
  },
  {
    quote: 'Brainlaya changed my life. Being able to learn at my own pace from world-class experts allowed me to upskill without leaving my full-time job.',
    name: 'Michael Chen',
    role: 'Product designer',
    avatar: 'https://avatars.githubusercontent.com/u/20110627',
  },
  {
    quote: 'The global community here is incredible. I built a network of peers and mentors across three continents while finishing my certification.',
    name: 'Amara Okafor',
    role: 'Data scientist',
    avatar: 'https://avatars.githubusercontent.com/u/106103625',
  },
]

function TestimonialCard({ testimonial }) {
  return (
    <figure className="flex flex-col justify-between rounded-2xl border border-surface-dim bg-surface-container-lowest p-8">
      <blockquote className="font-display text-[22px] leading-[1.45] text-on-surface">
        “{testimonial.quote}”
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-3">
        <img src={testimonial.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
        <div>
          <p className="text-[15px] font-medium text-on-surface">{testimonial.name}</p>
          <p className="text-sm text-on-surface-variant">{testimonial.role}</p>
        </div>
      </figcaption>
    </figure>
  )
}

function Testimonials() {
  const [index, setIndex] = useState(0)
  const next = () => setIndex((i) => (i + 1) % TESTIMONIALS.length)
  const prev = () => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
  const secondIndex = (index + 1) % TESTIMONIALS.length

  return (
    <section className="border-t border-surface-dim bg-surface px-16 py-24 max-lg:px-6 max-lg:py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_2fr] items-center gap-14 max-lg:grid-cols-1">
        <div>
          <h2 className="font-display text-[44px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface max-lg:text-[32px]">
            What students say
          </h2>
          <p className="mt-4 text-lg leading-[1.6] text-on-surface-variant">
            From learners who finished a course on Brainlaya
          </p>

          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-dim text-on-surface transition-colors hover:bg-surface-container-low"
            >
              <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-surface-dim text-on-surface transition-colors hover:bg-surface-container-low"
            >
              <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
          <TestimonialCard testimonial={TESTIMONIALS[index]} />
          <TestimonialCard testimonial={TESTIMONIALS[secondIndex]} />
        </div>
      </div>
    </section>
  )
}

export default Testimonials
