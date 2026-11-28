import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authApi } from '../lib/authApi'
import { disconnectSocket } from '../lib/socket'
import NotificationBell from './NotificationBell'
import Avatar from './Avatar'
import logo from '../assets/logo.png'
import {
  LayoutGrid, GraduationCap, Compass, ClipboardCheck, UsersRound, History, CalendarDays,
  Award, Bell, UserRound, Settings, CircleHelp, Menu, X, LogOut, Bookmark, Receipt,
} from 'lucide-react'

// Nav keys stay as pages pass them in `active`; shown in sentence case.
const sentence = (s) => s.charAt(0) + s.slice(1).toLowerCase()

const NAV_BY_ROLE = {
  teacher: [
    { label: 'Dashboard', icon: LayoutGrid, to: '/teacher' },
    { label: 'My Courses', icon: GraduationCap, to: '/teacher/courses' },
    { label: 'Schedule', icon: CalendarDays, to: '/teacher/schedule' },
    { label: 'Profile', icon: UserRound, to: '/teacher/profile' },
    { label: 'Settings', icon: Settings, to: '/teacher/settings' },
    { label: 'Help', icon: CircleHelp, to: '/teacher/help' },
  ],
  student: [
    { label: 'Dashboard', icon: LayoutGrid, to: '/student' },
    { label: 'Explore Courses', icon: Compass, to: '/courses' },
    { label: 'My Learning', icon: GraduationCap, to: '/student/courses' },
    { label: 'Schedule', icon: CalendarDays, to: '/student/schedule' },
    { label: 'Saved', icon: Bookmark, to: '/student/saved' },
    { label: 'Purchases', icon: Receipt, to: '/student/purchases' },
    { label: 'Certificates', icon: Award, to: '/student/certificates' },
    { label: 'Notifications', icon: Bell, to: '/student/notifications' },
    { label: 'Profile', icon: UserRound, to: '/student/profile' },
    { label: 'Settings', icon: Settings, to: '/student/settings' },
    { label: 'Help', icon: CircleHelp, to: '/student/help' },
  ],
  admin: [
    { label: 'Dashboard', icon: LayoutGrid, to: '/admin' },
    { label: 'Schedule', icon: CalendarDays, to: '/admin/schedule' },
    { label: 'Approval Queue', icon: ClipboardCheck, to: '/admin/courses/pending' },
    { label: 'All Courses', icon: GraduationCap, to: '/admin/courses' },
    { label: 'Users', icon: UsersRound, to: '/admin/users' },
    { label: 'Audit Log', icon: History, to: '/admin/audit-log' },
  ],
}

const ROLE_LABEL = { teacher: 'Instructor', student: 'Student', admin: 'Administrator' }

function DashboardShell({ active, children }) {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  if (!user) return null

  const navItems = NAV_BY_ROLE[user.role] || []

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } finally {
      disconnectSocket()
      useAuthStore.getState().clear()
      navigate('/login')
    }
  }

  const navList = (onNavigate) =>
    navItems.map((item) => {
      const isActive = item.label === active
      return (
        <Link
          key={item.label}
          to={item.to}
          onClick={onNavigate}
          aria-current={isActive ? 'page' : undefined}
          className={
            isActive
              ? 'flex h-9 items-center gap-2.5 rounded-lg bg-ink-soft px-3 text-sm font-medium text-white'
              : 'flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm text-on-ink-variant transition-colors hover:bg-ink-soft/60 hover:text-on-ink'
          }
        >
          <item.icon size={16} strokeWidth={1.5} aria-hidden="true" />
          {sentence(item.label)}
        </Link>
      )
    })

  const brand = (
    <>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1">
        <img src={logo} alt="" className="h-full w-full object-contain" />
      </span>
      Brainlaya
    </>
  )

  return (
    <div className="h-screen bg-surface max-lg:h-auto max-lg:min-h-screen">
      <div className="flex h-full max-lg:h-auto max-lg:flex-col">
        <aside className="flex w-64 shrink-0 flex-col gap-6 overflow-y-auto bg-ink p-4 max-lg:hidden">
          <Link to="/" className="flex h-8 items-center gap-2 px-1 text-base font-semibold text-white">
            {brand}
          </Link>
          <nav className="flex flex-col gap-0.5" aria-label="Dashboard">
            {navList()}
          </nav>
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/30" onClick={() => setMenuOpen(false)} />
            <div className="absolute top-0 left-0 flex h-full w-72 flex-col gap-6 bg-ink p-4 shadow-[var(--shadow-card-lg)]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 px-1 text-base font-semibold text-white">{brand}</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-on-ink-variant hover:bg-ink-soft"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <nav className="flex flex-col gap-0.5" aria-label="Dashboard">
                {navList(() => setMenuOpen(false))}
              </nav>
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="flex h-16 shrink-0 items-center gap-4 border-b border-surface-dim bg-surface-container-lowest px-8 max-lg:px-4">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low lg:hidden"
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
            <p className="text-base font-medium text-on-surface max-sm:hidden">{active && sentence(active)}</p>
            <div className="ml-auto flex items-center gap-3">
              <NotificationBell />
              <div className="flex items-center gap-2.5 border-l border-surface-dim pl-3">
                <Avatar src={user.avatar} name={user.name} size={32} />
                <div className="hidden leading-tight md:block">
                  <p className="text-sm font-medium text-on-surface">{user.name}</p>
                  <p className="text-xs text-outline">{ROLE_LABEL[user.role]}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
                >
                  <LogOut size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto px-8 py-8 max-lg:p-4">
            <div className="mx-auto max-w-[1440px]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  )
}

export default DashboardShell
