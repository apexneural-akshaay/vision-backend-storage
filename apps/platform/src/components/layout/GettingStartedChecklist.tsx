import { useState } from 'react'
import { CheckCircle, Circle, ChevronDown, ChevronUp, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/user-auth.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useSettingsStore } from '@/stores/settings.store'
import { useUIStore } from '@/stores/user-ui.store'
import type { UserRole } from '@/types'

interface ChecklistItem {
  id: string
  label: string
  path: string
  done: () => boolean
}

const useChecklist = (role: UserRole | undefined): ChecklistItem[] => {
  const branches    = useHierarchyStore(s => s.branches)
  const macs        = useHierarchyStore(s => s.macs)
  const cameras     = useCamerasStore(s => s.cameras)
  const notifs      = useSettingsStore(s => s.notificationChannels)
  const teamsConn   = useSettingsStore(s => s.teamsConnected)

  const OWNER_ITEMS: ChecklistItem[] = [
    { id: 'branch',   label: 'Add your first branch',            path: '/app/settings/org',           done: () => branches.length > 0 },
    { id: 'mac',      label: 'Pair a Mac unit',                  path: '/app/macs',                   done: () => macs.length > 0 },
    { id: 'camera',   label: 'Name your cameras',                path: '/app/devices',                done: () => cameras.some(c => !!c.name) },
    { id: 'notif',    label: 'Enable alerts (email or WhatsApp)', path: '/app/settings/notifications', done: () => notifs.email.enabled || notifs.whatsapp.enabled },
    { id: 'teams',    label: 'Connect Microsoft Teams',          path: '/app/settings/integrations',  done: () => teamsConn },
    { id: 'team',     label: 'Invite a team member',             path: '/app/settings/team',          done: () => false },
  ]

  const SM_ITEMS: ChecklistItem[] = [
    { id: 'live',     label: 'Check live camera feed',           path: '/app/live',                   done: () => false },
    { id: 'notif',    label: 'Enable WhatsApp alerts',           path: '/app/settings/notifications', done: () => notifs.whatsapp.enabled },
    { id: 'event',    label: 'Review your first event',          path: '/app/events',                 done: () => false },
  ]

  const RM_ITEMS: ChecklistItem[] = [
    { id: 'analytics',label: 'Open Analytics dashboard',         path: '/app/analytics',              done: () => false },
    { id: 'alerts',   label: 'Review region alerts',             path: '/app/alerts',                 done: () => false },
    { id: 'team',     label: 'Invite a store manager',           path: '/app/settings/team',          done: () => false },
  ]

  if (role === 'Owner') return OWNER_ITEMS
  if (role === 'StoreManager') return SM_ITEMS
  if (role === 'RegionManager') return RM_ITEMS
  return []
}

export const GettingStartedChecklist = ({ collapsed }: { collapsed: boolean }) => {
  const role = useAuthStore(s => s.user?.role)
  const dismissedKey = `vp_gs_dismissed_${role}`
  const [open, setOpen] = useState(true)
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(dismissedKey) === '1')
  const sidebarCollapsed = useUIStore(s => s.sidebarCollapsed)

  const items = useChecklist(role)

  if (dismissed || items.length === 0 || sidebarCollapsed) return null

  const doneCount = items.filter(i => i.done()).length
  const allDone = doneCount === items.length

  const dismiss = () => {
    localStorage.setItem(dismissedKey, '1')
    setDismissed(true)
  }

  if (collapsed) return null

  return (
    <div className="mx-2 mb-2 rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
      <div
        className="flex cursor-pointer items-center gap-2 px-3 py-2.5 select-none"
        onClick={() => setOpen(o => !o)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && setOpen(o => !o)}
        aria-expanded={open}
      >
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-200">Getting started</p>
          <p className="text-[10px] text-gray-400">{doneCount}/{items.length} done</p>
        </div>
        {open ? <ChevronUp size={13} className="text-gray-400 shrink-0" /> : <ChevronDown size={13} className="text-gray-400 shrink-0" />}
        <button
          type="button"
          onClick={e => { e.stopPropagation(); dismiss() }}
          className="shrink-0 rounded p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 cursor-pointer"
          aria-label="Dismiss checklist"
        >
          <X size={11} />
        </button>
      </div>

      {open && (
        <ul className="border-t border-gray-200 px-3 py-2 dark:border-gray-700 space-y-1">
          {items.map(item => {
            const done = item.done()
            return (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-xs transition-colors cursor-pointer',
                    done
                      ? 'text-gray-400 line-through'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700',
                  )}
                >
                  {done
                    ? <CheckCircle size={13} className="shrink-0 text-emerald-500" />
                    : <Circle size={13} className="shrink-0 text-gray-300 dark:text-gray-600" />
                  }
                  {item.label}
                </Link>
              </li>
            )
          })}
          {allDone && (
            <li className="px-1.5 py-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
              All steps complete!
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
