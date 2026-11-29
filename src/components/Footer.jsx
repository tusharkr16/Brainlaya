import { useState } from 'react'

const COLUMNS = [
  {
    title: 'Platform',
    links: ['Courses', 'Mentors', 'Pricing'],
  },
  {
    title: 'Support',
    links: ['Contact', 'Privacy policy', 'Terms of Service'],
  },
]

function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="border-t border-surface-dim bg-surface-container-low px-16 py-16 max-lg:px-6 max-lg:py-12">
      <div className="mx-auto grid max-w-7xl grid-cols-[1.3fr_1fr_1fr_1.3fr] gap-10 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <div>
          <p className="mb-3 text-lg font-semibold text-on-surface">Brainlaya</p>
          <p className="text-sm leading-relaxed text-on-surface-variant">
            Live and recorded courses from real teachers
            <br />
            <span className="text-outline">&copy; 2026 Brainlaya EdTech</span>
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-4 text-[15px] font-medium text-on-surface">{col.title}</h3>
            <ul className="flex flex-col gap-3">
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#" className="text-sm text-on-surface-variant transition-colors hover:text-on-surface">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="mb-4 text-[15px] font-medium text-on-surface">Newsletter</h3>
          <p className="mb-4 text-sm text-on-surface-variant">
            New courses and schedule changes
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="h-10 rounded-lg border border-surface-dim bg-surface-container-lowest px-3 text-sm text-on-surface outline-none focus:border-secondary"
            />
            <button
              type="submit"
              className="h-10 rounded-lg bg-secondary px-4 text-sm font-medium text-white transition-colors hover:bg-secondary-hover"
            >
              {subscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>
    </footer>
  )
}

export default Footer
