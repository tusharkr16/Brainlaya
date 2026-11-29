import { useState } from 'react'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import { PageHeader } from '../components/DashboardParts'
import { inputClass } from '../components/ListFieldEditor'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'

function PasswordField({ label, value, onChange, autoComplete, show, onToggle, minLength }) {
  return (
    <label className="block text-sm text-on-surface-variant">
      {label}
      <span className="relative mt-1.5 block">
        <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} required minLength={minLength} autoComplete={autoComplete} className={`${inputClass} pr-10`} />
        {onToggle && (
          <button type="button" onClick={onToggle} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-3 -translate-y-1/2 text-outline hover:text-on-surface">
            {show ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
          </button>
        )}
      </span>
    </label>
  )
}

function PasswordSection() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [status, setStatus] = useState(null) // { ok, msg }
  const [loading, setLoading] = useState(false)
  const mismatch = confirm && next !== confirm

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (mismatch) return
    setLoading(true)
    setStatus(null)
    try {
      await api.patch('/users/me/password', { currentPassword: current, newPassword: next })
      setStatus({ ok: true, msg: 'Password updated' })
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (err) {
      setStatus({ ok: false, msg: err.message || 'Something went wrong, try again' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-surface-dim bg-surface-container-lowest p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-saffron-soft text-on-saffron">
          <KeyRound size={16} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-medium text-on-surface">Password</h2>
          <p className="text-sm text-on-surface-variant">At least 8 characters</p>
        </div>
      </div>

      {status && (
        <p role={status.ok ? 'status' : 'alert'} className={`mt-5 rounded-lg px-4 py-3 text-sm ${status.ok ? 'bg-green-50 text-success' : 'bg-red-50 text-error'}`}>
          {status.msg}
        </p>
      )}

      <div className="mt-5 space-y-4">
        <PasswordField label="Current password" value={current} onChange={setCurrent} autoComplete="current-password" show={show} onToggle={() => setShow((v) => !v)} />
        <PasswordField label="New password" value={next} onChange={setNext} autoComplete="new-password" show={show} minLength={8} />
        <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" show={show} minLength={8} />
        {mismatch && <p className="text-sm text-error">The new passwords do not match</p>}
      </div>

      <button type="submit" disabled={loading || mismatch} className="mt-6 h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50">
        {loading ? 'Updating' : 'Update password'}
      </button>
    </form>
  )
}

function SettingsPage() {
  const user = useAuthStore((s) => s.user)
  return (
    <DashboardShell active="Settings">
      <PageHeader title="Settings" sub={`Signed in as ${user?.email}`} />
      <div className="max-w-lg">
        <PasswordSection />
      </div>
    </DashboardShell>
  )
}

export default SettingsPage
