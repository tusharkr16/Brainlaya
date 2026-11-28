import { useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import Avatar from '../components/Avatar'
import { Modal } from '@/components/ui/modal'
import {
  useAdminUsers,
  useSuspendUser,
  useReactivateUser,
  useChangeUserRole,
  useResetUser,
  useCreateUser,
  useUpdateUser,
  useSetUserPassword,
  useDeleteUser,
} from '../api/admin'
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews'
import { useAuthStore } from '../store/authStore'

const ROLE_OPTIONS = ['student', 'teacher', 'admin']

function CreateUserModal({ onClose }) {
  const createUser = useCreateUser()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' })

  const handleSubmit = (e) => {
    e.preventDefault()
    createUser.mutate(form, { onSuccess: onClose })
  }

  return (
    <Modal open onClose={onClose} className="max-w-md p-7">
      <h3 className="mb-5 text-xl font-medium text-on-surface">Add a user</h3>
      {createUser.error && <p className="mb-4 rounded-lg bg-error/10 px-4 py-2.5 text-sm font-medium text-error">{createUser.error.message}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <input
          type="text"
          required
          autoFocus
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        />
        <input
          type="email"
          required
          placeholder="Email address"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Password (min 8 characters)"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        />
        <select
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={createUser.isPending}
          className="rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {createUser.isPending ? 'Creating…' : 'Create user'}
        </button>
      </form>
    </Modal>
  )
}

function EditUserModal({ user, onClose }) {
  const updateUser = useUpdateUser()
  const setPassword = useSetUserPassword()
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [password, setPasswordValue] = useState('')
  const [saved, setSaved] = useState(false)

  const error = updateUser.error || setPassword.error

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaved(false)
    await updateUser.mutateAsync({ id: user._id, name, email })
    if (password) await setPassword.mutateAsync({ id: user._id, password })
    setPasswordValue('')
    setSaved(true)
  }

  return (
    <Modal open onClose={onClose} className="max-w-md p-7">
      <h3 className="mb-1 text-xl font-medium text-on-surface">Edit user</h3>
      <p className="mb-5 text-sm text-on-surface-variant">Update details, or set a new password.</p>
      {error && <p className="mb-4 rounded-lg bg-error/10 px-4 py-2.5 text-sm font-medium text-error">{error.message}</p>}
      {saved && <p className="mb-4 rounded-lg bg-brand-green/10 px-4 py-2.5 text-sm font-medium text-brand-green">Saved.</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        />
        <input
          type="password"
          minLength={8}
          placeholder="New password (leave blank to keep current)"
          value={password}
          onChange={(e) => setPasswordValue(e.target.value)}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={updateUser.isPending || setPassword.isPending}
          className="rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {updateUser.isPending || setPassword.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </Modal>
  )
}

function DeleteUserModal({ user, onClose }) {
  const deleteUser = useDeleteUser()
  const [confirmEmail, setConfirmEmail] = useState('')
  const matches = confirmEmail.trim().toLowerCase() === user.email.toLowerCase()

  const handleSubmit = (e) => {
    e.preventDefault()
    deleteUser.mutate(user._id, { onSuccess: onClose })
  }

  return (
    <Modal open onClose={onClose} className="max-w-md p-7">
      <h3 className="mb-1 text-xl font-medium text-on-surface">Delete this user</h3>
      <p className="mb-5 text-sm text-on-surface-variant">
        This permanently deletes <strong>{user.name}</strong>&apos;s account. This cannot be undone. Type{' '}
        <span className="font-mono font-medium text-on-surface">{user.email}</span> to confirm.
      </p>
      {deleteUser.error && <p className="mb-4 rounded-lg bg-error/10 px-4 py-2.5 text-sm font-medium text-error">{deleteUser.error.message}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <input
          type="email"
          required
          autoFocus
          placeholder={user.email}
          value={confirmEmail}
          onChange={(e) => setConfirmEmail(e.target.value)}
          className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={!matches || deleteUser.isPending}
          className="rounded-lg bg-error px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-error/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {deleteUser.isPending ? 'Deleting…' : 'Delete user'}
        </button>
      </form>
    </Modal>
  )
}

function ResetUserModal({ user, onClose }) {
  const resetUser = useResetUser()
  const [confirmEmail, setConfirmEmail] = useState('')
  const [result, setResult] = useState(null)

  const matches = confirmEmail.trim().toLowerCase() === user.email.toLowerCase()

  const handleSubmit = (e) => {
    e.preventDefault()
    resetUser.mutate({ id: user._id, confirmEmail }, { onSuccess: (res) => setResult(res.data.tempPassword) })
  }

  return (
    <Modal open onClose={onClose} className="max-w-md p-7">
      {result ? (
        <div>
          <h3 className="mb-2 text-xl font-medium text-on-surface">Reset complete</h3>
          <p className="mb-4 text-sm text-on-surface-variant">
            {user.name}&apos;s password was changed and every session was revoked. Share this temporary password securely —
            it won&apos;t be shown again.
          </p>
          <p className="select-all rounded-lg border border-surface-dim bg-surface-container-low px-4 py-3 text-center font-mono text-sm font-medium text-on-surface">
            {result}
          </p>
          <button type="button" onClick={onClose} className="mt-5 w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-white hover:bg-primary-hover">
            Done
          </button>
        </div>
      ) : (
        <div>
          <h3 className="mb-1 text-xl font-medium text-on-surface">Reset this user</h3>
          <p className="mb-5 text-sm text-on-surface-variant">
            This sets a new temporary password for <strong>{user.name}</strong> and signs them out everywhere. It does not
            touch their courses or enrollments. Type <span className="font-mono font-medium text-on-surface">{user.email}</span> to confirm.
          </p>
          {resetUser.error && <p className="mb-4 rounded-lg bg-error/10 px-4 py-2.5 text-sm font-medium text-error">{resetUser.error.message}</p>}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <input
              type="email"
              required
              autoFocus
              placeholder={user.email}
              value={confirmEmail}
              onChange={(e) => setConfirmEmail(e.target.value)}
              className="rounded-lg border border-surface-dim px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!matches || resetUser.isPending}
              className="rounded-lg bg-error px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-error/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resetUser.isPending ? 'Resetting…' : 'Reset user'}
            </button>
          </form>
        </div>
      )}
    </Modal>
  )
}

function AdminUsers() {
  const currentUser = useAuthStore((s) => s.user)
  const [role, setRole] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const { data, isPending, isError, error, refetch } = useAdminUsers({ role, q, page, limit: 20 })
  const suspendUser = useSuspendUser()
  const reactivateUser = useReactivateUser()
  const changeRole = useChangeUserRole()
  const [resettingUser, setResettingUser] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)
  const [creating, setCreating] = useState(false)

  const users = data?.data || []
  const meta = data?.meta
  const mutationError = suspendUser.error || reactivateUser.error || changeRole.error

  return (
    <DashboardShell active="Users">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[36px] leading-[1.1] font-normal tracking-[-0.02em] text-on-surface">Users</h1>
          <p className="mt-2 text-[15px] text-on-surface-variant">{meta ? `${meta.total} people` : 'Teachers, students and admins'}</p>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search name or email"
            value={q}
            onChange={(e) => {
              setPage(1)
              setQ(e.target.value)
            }}
            className="rounded-lg border border-surface-dim bg-surface-container-lowest px-4 py-2.5 text-sm outline-none focus:border-primary"
          />
          <select
            value={role}
            onChange={(e) => {
              setPage(1)
              setRole(e.target.value)
            }}
            className="rounded-lg border border-surface-dim bg-surface-container-lowest px-4 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="">All roles</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            Add user
          </button>
        </div>
      </div>

      {mutationError && (
        <p role="alert" className="mb-4 rounded-lg bg-error/10 px-4 py-2.5 text-sm font-medium text-error">
          {mutationError.message}
        </p>
      )}

      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} onRetry={refetch} />}

      {!isPending && !isError && (
        users.length === 0 ? (
          <EmptyState title="No users found" />
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl border border-surface-dim bg-surface-container-lowest">
              <table className="w-full text-left">
                <thead className="border-b border-surface-dim text-sm text-on-surface-variant">
                  <tr>
                    <th className="px-5 py-3 font-normal">Name</th>
                    <th className="px-5 py-3 font-normal">Role</th>
                    <th className="px-5 py-3 font-normal">Joined</th>
                    <th className="px-5 py-3 font-normal">Status</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-dim">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar src={u.avatar} name={u.name} size={36} />
                          <div className="min-w-0">
                            <p className="font-medium text-on-surface">{u.name}</p>
                            <p className="truncate text-xs text-on-surface-variant">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={u.role}
                          disabled={u._id === currentUser.id || changeRole.isPending}
                          onChange={(e) => changeRole.mutate({ id: u._id, role: e.target.value })}
                          className="rounded-lg border border-surface-dim bg-surface px-2.5 py-1.5 text-sm outline-none focus:border-primary disabled:opacity-50"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-on-surface-variant">{new Date(u.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td className="px-5 py-4">
                        <span
                          className={
                            u.status === 'active'
                              ? 'inline-flex items-center gap-2 text-sm text-on-surface-variant before:h-1.5 before:w-1.5 before:rounded-full before:bg-success'
                              : 'inline-flex items-center gap-2 text-sm text-error before:h-1.5 before:w-1.5 before:rounded-full before:bg-error'
                          }
                        >
                          {u.status === 'active' ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingUser(u)}
                            className="rounded-lg border border-surface-dim px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-low"
                          >
                            Edit
                          </button>
                          {u.status === 'active' ? (
                            <button
                              type="button"
                              onClick={() => suspendUser.mutate(u._id)}
                              disabled={u._id === currentUser.id || suspendUser.isPending}
                              className="rounded-lg border border-surface-dim px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-low disabled:opacity-50"
                            >
                              Suspend
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => reactivateUser.mutate(u._id)}
                              disabled={reactivateUser.isPending}
                              className="rounded-lg border border-surface-dim px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-low disabled:opacity-50"
                            >
                              Reactivate
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setResettingUser(u)}
                            className="rounded-lg border border-surface-dim px-3 py-1.5 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-low"
                          >
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingUser(u)}
                            disabled={u._id === currentUser.id}
                            className="rounded-lg bg-error/10 px-3 py-1.5 text-xs font-medium text-error transition-colors hover:bg-error/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {meta && meta.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-surface-dim px-4 py-2 text-sm font-medium text-on-surface disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm text-on-surface-variant">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-surface-dim px-4 py-2 text-sm font-medium text-on-surface disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )
      )}

      {resettingUser && <ResetUserModal user={resettingUser} onClose={() => setResettingUser(null)} />}
      {editingUser && <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} />}
      {deletingUser && <DeleteUserModal user={deletingUser} onClose={() => setDeletingUser(null)} />}
      {creating && <CreateUserModal onClose={() => setCreating(false)} />}
    </DashboardShell>
  )
}

export default AdminUsers
