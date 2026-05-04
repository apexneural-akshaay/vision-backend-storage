import { useEffect, useMemo, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Tabs, type TabItem, EmptyState } from '@/components/user-shared'
import { NotificationRow } from './NotificationRow'
import { useNotificationsStore, selectUnreadCount } from '@/stores/notifications.store'
import type { AlertSeverity } from '@/types'

type TabKey = 'all' | 'critical' | 'warning' | 'info'

interface NotificationPanelProps {
  open: boolean
  onClose: () => void
  anchorRef: RefObject<HTMLElement | null>
}

const useIsDesktop = () => {
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const cb = () => setIsDesktop(mq.matches)
    mq.addEventListener('change', cb)
    return () => mq.removeEventListener('change', cb)
  }, [])
  return isDesktop
}

export const NotificationPanel = ({ open, onClose, anchorRef }: NotificationPanelProps) => {
  const isDesktop = useIsDesktop()
  const items = useNotificationsStore(s => s.items)
  const unread = useNotificationsStore(selectUnreadCount)
  const markAllRead = useNotificationsStore(s => s.markAllRead)
  const [tab, setTab] = useState<TabKey>('all')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open || !isDesktop) return
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node
      const panel = document.getElementById('notif-panel')
      if (panel?.contains(target)) return
      if (anchorRef.current?.contains(target)) return
      onClose()
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open, isDesktop, onClose, anchorRef])

  const filtered = useMemo(() => {
    if (tab === 'all') return items
    return items.filter(n => n.alert.severity === (tab as AlertSeverity))
  }, [items, tab])

  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { all: items.length, critical: 0, warning: 0, info: 0 }
    for (const n of items) {
      if (n.alert.severity === 'critical') c.critical++
      else if (n.alert.severity === 'warning') c.warning++
      else if (n.alert.severity === 'info') c.info++
    }
    return c
  }, [items])

  const tabs: TabItem<TabKey>[] = [
    { value: 'all', label: 'All', count: counts.all },
    { value: 'critical', label: 'Critical', count: counts.critical },
    { value: 'warning', label: 'Warnings', count: counts.warning },
    { value: 'info', label: 'Info', count: counts.info },
  ]

  if (!open) return null

  const header = (
    <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-50">Notifications</h2>
        {unread > 0 && (
          <span className="rounded-full bg-brand-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {unread}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={markAllRead}
        disabled={unread === 0}
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      >
        <CheckCheck size={14} />
        Mark all read
      </button>
    </div>
  )

  const tabsBar = (
    <div className="px-2 pt-2">
      <Tabs items={tabs} value={tab} onChange={setTab} variant="underline" />
    </div>
  )

  const body = filtered.length === 0 ? (
    <div className="py-10">
      <EmptyState icon={Bell} title="No notifications" description="You're all caught up." />
    </div>
  ) : (
    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
      {filtered.map(notif => (
        <li key={notif.id}>
          <NotificationRow notif={notif} onNavigate={onClose} />
        </li>
      ))}
    </ul>
  )

  const footer = (
    <div className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 px-4 py-2.5">
      <Link
        to="/app/alerts"
        onClick={onClose}
        className="inline-flex w-full items-center justify-center rounded-md py-2 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 cursor-pointer"
      >
        View all alerts →
      </Link>
    </div>
  )

  if (isDesktop) {
    return createPortal(
      <div
        id="notif-panel"
        role="dialog"
        aria-label="Notifications"
        className="fixed right-4 top-16 z-40 flex w-[400px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-elevated dark:border-gray-800 dark:bg-gray-900"
        style={{ maxHeight: 520 }}
      >
        {header}
        {tabsBar}
        <div className="flex-1 overflow-y-auto">{body}</div>
        {footer}
      </div>,
      document.body,
    )
  }

  // Mobile: bottom sheet
  return createPortal(
    <div className="fixed inset-0 z-40">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        id="notif-panel"
        role="dialog"
        aria-label="Notifications"
        className={cn(
          'absolute inset-x-0 bottom-0 flex flex-col rounded-t-2xl bg-white dark:bg-gray-900 shadow-elevated',
          'max-h-[90vh] animate-toastSlideUp',
        )}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-8 rounded-full bg-gray-300 dark:bg-gray-700" />
        </div>
        {header}
        {tabsBar}
        <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
        <div className="safe-pb">{footer}</div>
      </div>
    </div>,
    document.body,
  )
}
