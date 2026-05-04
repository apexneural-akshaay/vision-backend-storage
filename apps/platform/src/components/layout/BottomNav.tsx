import { Link, useLocation } from 'react-router-dom'
import {
  Home,
  Video,
  BarChart2,
  Bell,
  Menu,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/cn'
import { useAlertsStore } from '@/stores/alerts.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { useRoleScope } from '@/hooks/useRoleScope'

interface Tab {
  icon: LucideIcon
  i18nKey: string
  path: string
  matchPrefixes?: string[]
  badge?: 'alertCount'
}

const TABS_OWNER: Tab[] = [
  { icon: Home,     i18nKey: 'nav.home',      path: '/app/home' },
  { icon: BarChart2,i18nKey: 'nav.analytics', path: '/app/analytics' },
  { icon: Video,    i18nKey: 'nav.live',       path: '/app/live' },
  { icon: Bell,     i18nKey: 'nav.alerts',     path: '/app/alerts', badge: 'alertCount' },
  { icon: Menu,     i18nKey: 'nav.more',       path: '/app/settings', matchPrefixes: ['/app/settings', '/app/reports', '/app/overview', '/app/devices', '/app/macs', '/app/cameras', '/app/events', '/app/incidents', '/app/analytics'] },
]

const TABS_STORE: Tab[] = [
  { icon: Home,  i18nKey: 'nav.home',   path: '/app/home' },
  { icon: Video, i18nKey: 'nav.live',   path: '/app/live' },
  { icon: Bell,  i18nKey: 'nav.alerts', path: '/app/alerts', badge: 'alertCount' },
  { icon: Menu,  i18nKey: 'nav.more',   path: '/app/settings', matchPrefixes: ['/app/settings', '/app/reports', '/app/devices', '/app/macs', '/app/cameras', '/app/events', '/app/incidents'] },
]

const isActive = (current: string, tab: Tab) => {
  if (tab.matchPrefixes) {
    return tab.matchPrefixes.some(p => current === p || current.startsWith(p + '/'))
  }
  return current === tab.path || current.startsWith(tab.path + '/')
}

interface BottomNavProps {
  className?: string
}

export const BottomNav = ({ className }: BottomNavProps) => {
  const { t } = useTranslation()
  const location = useLocation()
  const user = useAuthStore(s => s.user)
  const { filterAlerts } = useRoleScope()
  const alerts = useAlertsStore(s => s.alerts)

  if (!user) return null
  const activeAlerts = filterAlerts(alerts).filter(a => a.status === 'active').length
  const tabs = user.role === 'Owner' || user.role === 'RegionManager' ? TABS_OWNER : TABS_STORE

  return (
    <nav
      className={cn(
        'fixed bottom-0 inset-x-0 z-30 border-t border-gray-200 bg-white/95 dark:border-gray-800 dark:bg-gray-900/95 backdrop-blur',
        'safe-pb',
        className,
      )}
      aria-label="Bottom navigation"
    >
      <ul className="flex h-14 items-stretch">
        {tabs.map(tab => {
          const active = isActive(location.pathname, tab)
          const Icon = tab.icon
          const showBadge = tab.badge === 'alertCount' && activeAlerts > 0
          return (
            <li key={tab.path} className="flex-1">
              <Link
                to={tab.path}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex h-full w-full flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors',
                  active
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300',
                )}
              >
                <span className="relative">
                  <Icon size={20} />
                  {showBadge && (
                    <span
                      aria-label={`${activeAlerts} active alerts`}
                      className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white"
                    >
                      {activeAlerts > 99 ? '99+' : activeAlerts}
                    </span>
                  )}
                </span>
                <span className="text-[11px] font-medium">{t(tab.i18nKey)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
