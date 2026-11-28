import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { authApi } from '../lib/authApi'
import { useAuthStore } from '../store/authStore'
import hero from '../assets/hero.jpg'
import logo from '../assets/logo.png'

const HOME_BY_ROLE = { teacher: '/teacher', student: '/student', admin: '/admin' }

// Seeded demo accounts (see src/seed.js); all share one password.
const DEMO_ACCOUNTS = [
  { label: 'Student', email: 'student@brainlaya.dev', note: 'Courses, calendar, checkout' },
  { label: 'Teacher', email: 'teacher@brainlaya.dev', note: 'Course building, grading' },
  { label: 'Admin', email: 'admin@brainlaya.dev', note: 'Approvals, users, analytics' },
]
const DEMO_PASSWORD = 'Password123!'

const input =
  'h-11 w-full rounded-lg border border-surface-dim bg-surface-container-lowest px-3 text-[15px] text-on-surface outline-none placeholder:text-outline focus:border-primary'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const login = async (em, pw) => {
    setError('')
    setSubmitting(true)
    try {
      const res = await authApi.login({ email: em, password: pw })
      useAuthStore.getState().setSession(res.data.user, res.data.accessToken)
      navigate(location.state?.from || HOME_BY_ROLE[res.data.user.role] || '/')
    } catch (err) {
      setError(err.message || 'Something went wrong, try again')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-surface">
      <aside className="relative hidden w-[46%] flex-col justify-end overflow-hidden bg-ink p-14 lg:flex">
        <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="relative">
          <p className="font-display text-[44px] leading-[1.1] text-white">Pick up where you left off.</p>
          <p className="mt-4 max-w-md text-lg leading-[1.6] text-on-ink">
            Your courses, next live class and assignments are on your dashboard as soon as you log in.
          </p>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <img src={logo} alt="" className="mb-8 h-10 w-10 rounded-lg bg-white p-1.5 lg:hidden" />
          <h1 className="font-display text-[36px] leading-[1.1] font-normal text-on-surface">Log in</h1>
          <p className="mt-2 text-[15px] text-on-surface-variant">
            New here?{' '}
            <Link to="/signup" className="text-primary hover:underline">Create an account</Link>
          </p>

          {error && (
            <div role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-error">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault()
              login(email, password)
            }}
            className="mt-8 flex flex-col gap-4"
          >
            <label className="block text-sm text-on-surface-variant">
              Email
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={`${input} mt-1.5`} />
            </label>
            <label className="block text-sm text-on-surface-variant">
              Password
              <span className="relative mt-1.5 block">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${input} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-outline hover:text-on-surface"
                >
                  {showPw ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                </button>
              </span>
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-[15px] font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? 'Logging in' : 'Continue'}
              {!submitting && <ArrowRight size={16} strokeWidth={1.5} />}
            </button>
          </form>

          <div className="mt-10 border-t border-surface-dim pt-6">
            <p className="text-sm text-on-surface-variant">Try a demo account</p>
            <ul className="mt-3 divide-y divide-surface-dim overflow-hidden rounded-xl border border-surface-dim bg-surface-container-lowest">
              {DEMO_ACCOUNTS.map((acc) => (
                <li key={acc.email}>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => login(acc.email, DEMO_PASSWORD)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-on-surface">{acc.label}</span>
                      <span className="block truncate text-xs text-on-surface-variant">{acc.note}</span>
                    </span>
                    <ArrowRight size={16} strokeWidth={1.5} className="text-outline" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Login
