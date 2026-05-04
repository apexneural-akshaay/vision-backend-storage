import { NavLink, Outlet } from 'react-router-dom'
import {
  User, Users, Bell, HardDrive, Globe, Plug, GitBranch, Building2, ScrollText, Paintbrush,
  ShieldCheck, Timer, Bookmark,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { PageHeader, ErrorBoundary } from '@/components/user-shared'
import { useAuthStore } from '@/stores/user-auth.store'
import type { UserRole } from '@/types'

interface NavEntry {
  to: string
  i18nKey: string
  icon: React.ElementType
  roles?: UserRole[]
}

const SETTINGS_NAV: NavEntry[] = [
  { to: 'profile',       i18nKey: 'settings.profile',       icon: User },
  { to: 'preferences',   i18nKey: 'settings.preferences',   icon: Globe },
  { to: 'security',      i18nKey: 'settings.security',      icon: ShieldCheck },
  { to: 'notifications', i18nKey: 'settings.notifications', icon: Bell },
  { to: 'integrations',  i18nKey: 'settings.integrations',  icon: Plug },
  { to: 'alert-routing', i18nKey: 'settings.alertRouting',  icon: GitBranch },
  { to: 'alert-sla',     i18nKey: 'settings.alertSLA',      icon: Timer },
  { to: 'saved-views',   i18nKey: 'settings.savedViews',    icon: Bookmark },
  { to: 'team',          i18nKey: 'settings.team',          icon: Users },
  { to: 'org',           i18nKey: 'settings.org',           icon: Building2, roles: ['Owner'] },
  { to: 'retention',     i18nKey: 'settings.retention',     icon: HardDrive, roles: ['Owner'] },
  { to: 'audit-log',     i18nKey: 'settings.auditLog',      icon: ScrollText, roles: ['Owner', 'RegionManager'] },
  { to: 'white-label',   i18nKey: 'settings.whiteLabel',    icon: Paintbrush, roles: ['Owner'] },
]

export const SettingsShell = () => {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const role = user?.role

  const visibleNav = SETTINGS_NAV.filter(n => !n.roles || (role && n.roles.includes(role)))

  return (
    <div>
      <PageHeader back title={t('settings.title')} />

      <div className="grid grid-cols-1 md:grid-cols-[230px_1fr]">
        <nav
          className="flex gap-1 overflow-x-auto border-b border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-800 dark:bg-gray-900/60 md:flex-col md:gap-0.5 md:border-b-0 md:border-r md:px-3 md:py-5 md:overflow-x-visible"
          aria-label="Settings sections"
        >
          {visibleNav.map(n => {
            const Icon = n.icon
            return (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  cn(
                    'inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                    isActive
                      ? 'bg-white text-brand-700 shadow-sm ring-1 ring-gray-200 dark:bg-gray-800 dark:text-brand-300 dark:ring-gray-700'
                      : 'text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100',
                  )
                }
              >
                <Icon size={16} className="shrink-0" />
                {t(n.i18nKey)}
              </NavLink>
            )
          })}
        </nav>

        <div className="min-w-0 p-4 md:p-6">
          <ErrorBoundary variant="page">
            <Outlet />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  )
}
