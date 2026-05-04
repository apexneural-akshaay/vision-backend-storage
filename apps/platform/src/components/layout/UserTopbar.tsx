import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { ShieldCheck, Sun, Moon, Search, LogOut, User as UserIcon, Command } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Avatar } from '@/components/user-shared'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { BranchSwitcher } from './BranchSwitcher'
import { useUIStore } from '@/stores/user-ui.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { navFor, isActivePath } from './userNavConfig'
import { ROLE_LABELS } from '@/types'

const titleFor = (path: string, role: string): string => {
  if (path.startsWith('/app/cameras/') && path.endsWith('/zones')) return 'Zones'
  if (path.startsWith('/app/macs/') && path.endsWith('/connectivity')) return 'Mac Connectivity'
  if (path.startsWith('/app/macs/')) return 'Mac Detail'
  if (path.startsWith('/app/devices/')) return 'Camera'
  if (path.startsWith('/app/events/')) return 'Event Detail'
  if (path === '/app/live') return 'Live'
  if (path.startsWith('/app/settings')) return 'Settings'
  const match = navFor(role as any).find(n => isActivePath(path, n))
  return match?.label ?? 'Vision Platform'
}

export const Topbar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useUIStore(s => s.theme)
  const toggleTheme = useUIStore(s => s.toggleTheme)
  const setCommandPaletteOpen = useUIStore(s => s.setCommandPaletteOpen)
  const { user, logout } = useAuthStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between',
        'border-b border-gray-200 bg-white/90 dark:border-gray-800 dark:bg-gray-900/90 backdrop-blur',
        'px-4 md:h-16 md:px-6',
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 md:hidden cursor-pointer"
          aria-label="Vision Platform home"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-500 text-white">
            <ShieldCheck size={14} />
          </div>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-50">
            Vision Platform
          </span>
        </Link>
        <h1 className="hidden truncate text-lg font-semibold text-gray-900 dark:text-gray-50 md:block">
          {user ? titleFor(location.pathname, user.role) : 'Vision Platform'}
        </h1>
      </div>

      <div className="flex items-center gap-1 md:gap-2">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden h-9 items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 text-xs text-gray-500 md:flex cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="Open command palette"
        >
          <Search size={14} />
          <span>Search…</span>
          <kbd className="ml-2 hidden items-center gap-0.5 rounded bg-white dark:bg-gray-900 px-1.5 py-0.5 font-mono text-[10px] text-gray-600 dark:text-gray-300 md:inline-flex">
            <Command size={10} />K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden cursor-pointer"
          aria-label="Search"
        >
          <Search size={18} />
        </button>

        <BranchSwitcher />

        <NotificationBell />

        <button
          type="button"
          onClick={toggleTheme}
          className="hidden h-10 w-10 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer md:inline-flex"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="User menu"
            aria-expanded={menuOpen}
            className="cursor-pointer rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Avatar name={user?.name ?? 'User'} size="sm" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-elevated dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="border-b border-gray-200 dark:border-gray-800 px-4 py-3">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-gray-500">{user?.email}</p>
                {user && (
                  <p className="mt-1 inline-flex rounded-full bg-brand-50 dark:bg-brand-500/15 px-2 py-0.5 text-[10px] font-medium text-brand-700 dark:text-brand-300">
                    {ROLE_LABELS[user.role]}
                  </p>
                )}
              </div>
              <div className="py-1">
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    toggleTheme()
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800 md:hidden"
                >
                  {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                  {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                </button>
                <Link
                  role="menuitem"
                  to="/app/settings/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex cursor-pointer items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <UserIcon size={14} />
                  Profile & settings
                </Link>
                <Link
                  role="menuitem"
                  to="/change-password"
                  onClick={() => setMenuOpen(false)}
                  className="flex cursor-pointer items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <UserIcon size={14} />
                  Change password
                </Link>
                <button
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
