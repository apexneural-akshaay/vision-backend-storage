import { Link, useLocation } from 'react-router-dom'
import { ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { navFor, isActivePath } from './userNavConfig'
import { useUIStore } from '@/stores/user-ui.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { useAlertsStore } from '@/stores/alerts.store'
import { useWhiteLabelStore } from '@/stores/whiteLabel.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { ROLE_LABELS } from '@/types'
import { GettingStartedChecklist } from './GettingStartedChecklist'

interface SidebarProps {
  className?: string
}

export const Sidebar = ({ className }: SidebarProps) => {
  const { t } = useTranslation()
  const location = useLocation()
  const collapsed = useUIStore(s => s.sidebarCollapsed)
  const toggleSidebar = useUIStore(s => s.toggleSidebar)
  const user = useAuthStore(s => s.user)
  const org = useAuthStore(s => s.org)
  const alerts = useAlertsStore(s => s.alerts)
  const { filterAlerts } = useRoleScope()
  const wl = useWhiteLabelStore(s => s.settings)

  if (!user) return null
  const items = navFor(user.role)
  const activeAlertCount = filterAlerts(alerts).filter(a => a.status === 'active').length

  return (
    <aside
      className={cn(
        'flex flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
        'transition-[width] duration-200',
        collapsed ? 'w-[68px]' : 'w-60',
        className,
      )}
      aria-label="Primary navigation"
    >
      <div
        className={cn(
          'flex h-16 items-center border-b border-gray-200 dark:border-gray-800 px-4',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        <Link to="/" className="flex items-center gap-2 cursor-pointer">
          {wl.logoUrl ? (
            <img
              src={wl.logoUrl}
              alt={wl.platformName}
              className="h-8 w-8 rounded-lg object-contain"
              onError={e => { e.currentTarget.style.display = 'none' }}
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
              <ShieldCheck size={16} />
            </div>
          )}
          {!collapsed && (
            <span className="truncate text-sm font-semibold text-gray-900 dark:text-gray-50">
              {wl.platformName}
            </span>
          )}
        </Link>
      </div>

      {!collapsed && org && (
        <div className="border-b border-gray-200 dark:border-gray-800 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-gray-400">{t('common.organization')}</p>
          <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {org.name}
          </p>
          <p className="truncate text-xs text-gray-500">{ROLE_LABELS[user.role]}</p>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <ul className="flex flex-col gap-0.5">
          {items.map((item, idx) => {
            // Divider
            if (item.divider) {
              return (
                <li key={`divider-${idx}`}>
                  <hr className="my-2 border-gray-200 dark:border-gray-800" />
                </li>
              )
            }

            const active = isActivePath(location.pathname, item)
            const Icon = item.icon
            const showAlertBadge = item.badge === 'alertCount' && activeAlertCount > 0
            const showNewBadge = item.badge === 'new'
            const isVega = item.special === true

            return (
              <li key={item.path || `item-${idx}`}>
                {/* Section label — only when sidebar is expanded */}
                {item.sectionLabel && !collapsed && (
                  <p className="mt-1 mb-0.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-600">
                    {item.sectionLabel}
                  </p>
                )}
                <Link
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-pointer transition-colors',
                    isVega
                      ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400'
                      : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    isVega
                      ? active
                        ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300'
                        : 'text-violet-600/70 hover:bg-violet-50 hover:text-violet-700 dark:text-violet-400/70 dark:hover:bg-violet-500/10 dark:hover:text-violet-300'
                      : active
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100',
                    collapsed && 'justify-center px-2',
                  )}
                >
                  <span className="relative shrink-0">
                    <Icon size={18} />
                    {showAlertBadge && (
                      <span
                        aria-label={`${activeAlertCount} active alerts`}
                        className="absolute -right-1.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white"
                      >
                        {activeAlertCount > 99 ? '99+' : activeAlertCount}
                      </span>
                    )}
                  </span>
                  {!collapsed && (
                    <span className="flex flex-1 items-center gap-1.5">
                      {t(item.i18nKey)}
                      {isVega && (
                        <span className="rounded-full bg-violet-100 px-1.5 py-0.5 text-[9px] font-semibold leading-none text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                          AI
                        </span>
                      )}
                      {showNewBadge && (
                        <span className="ml-auto rounded-full bg-brand-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          NEW
                        </span>
                      )}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <GettingStartedChecklist collapsed={collapsed} />

      <div className="border-t border-gray-200 dark:border-gray-800 p-2">
        <button
          type="button"
          onClick={toggleSidebar}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-lg text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : (
            <>
              <ChevronLeft size={14} />
              {t('common.collapse')}
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
