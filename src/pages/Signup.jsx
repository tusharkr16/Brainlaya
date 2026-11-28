import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../lib/authApi'
import { useAuthStore } from '../store/authStore'
import hero from '../assets/hero.jpg'

const HOME_BY_ROLE = { teacher: '/teacher', student: '/student' }

function Signup() {
  const navigate = useNavigate()
  const [role, setRole] = useState('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await authApi.signup({ name, email, password, role })
      useAuthStore.getState().setSession(res.data.user, res.data.accessToken)
      navigate(HOME_BY_ROLE[res.data.user.role] || '/')
    } catch (err) {
      setError(err.message || 'Something went wrong, try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const field = 'h-11 w-full rounded-lg border border-surface-dim bg-surface-container-lowest px-3 text-[15px] text-on-surface outline-none placeholder:text-outline focus:border-primary'

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-surface">
      <aside className="relative hidden w-[46%] flex-col justify-end overflow-hidden bg-ink p-14 lg:flex">
        <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="relative">
          <p className="font-display text-[44px] leading-[1.1] text-white">{role === 'teacher' ? 'Teach live, keep every class recorded.' : 'Learn live with a real teacher.'}</p>
          <p className="mt-4 max-w-md text-lg leading-[1.6] text-on-ink">
            {role === 'teacher'
              ? 'Build a course, schedule classes and grade assignments in one place. An admin reviews each course before it goes live.'
              : 'Join scheduled classes, catch up on recordings and keep your notes and assignments next to each lesson.'}
          </p>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-[36px] leading-[1.1] font-normal text-on-surface">Create your account</h1>
          <p className="mt-2 text-[15px] text-on-surface-variant">
            Already have one? <Link to="/login" className="text-primary hover:underline">Log in</Link>
          </p>

          <div className="mt-8 grid grid-cols-2 gap-1 rounded-lg border border-surface-dim bg-surface-container-lowest p-1" role="radiogroup" aria-label="Account type">
            {[
              { key: 'student', label: 'I want to learn' },
              { key: 'teacher', label: 'I want to teach' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                role="radio"
                aria-checked={role === opt.key}
                onClick={() => setRole(opt.key)}
                className={`h-9 rounded-md text-sm transition-colors ${role === opt.key ? 'bg-ink font-medium text-white' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-error">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <label className="block text-sm text-on-surface-variant">
              Full name
              <input type="text" required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" className={`${field} mt-1.5`} />
            </label>
            <label className="block text-sm text-on-surface-variant">
              Email
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={`${field} mt-1.5`} />
            </label>
            <label className="block text-sm text-on-surface-variant">
              Password
              <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className={`${field} mt-1.5`} />
            </label>
            <button type="submit" disabled={submitting} className="mt-2 h-11 rounded-lg bg-primary text-[15px] font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60">
              {submitting ? 'Creating account' : 'Create account'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default Signup
