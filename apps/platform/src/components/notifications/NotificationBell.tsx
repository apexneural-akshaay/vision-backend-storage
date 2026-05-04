import { useEffect, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useNotificationsStore, selectUnreadCount } from '@/stores/notifications.store'
import { useUIStore } from '@/stores/user-ui.store'
import { NotificationPanel } from './NotificationPanel'

export const NotificationBell = () => {
  const unreadCount = useNotificationsStore(selectUnreadCount)
  const items = useNotificationsStore(s => s.items)
  const setPanelOpen = useUIStore(s => s.setNotificationPanelOpen)
  const panelOpen = useUIStore(s => s.notificationPanelOpen)
  const anchorRef = useRef<HTMLButtonElement>(null)

  const [shake, setShake] = useState(false)
  const [pulse, setPulse] = useState(false)
  const lastCountRef = useRef(unreadCount)
  const lastCriticalIdRef = useRef<string | null>(null)

  useEffect(() => {
    const latest = items[0]
    if (!latest) return

    const newCritical =
      !latest.read &&
      latest.alert.severity === 'critical' &&
      latest.id !== lastCriticalIdRef.current

    if (newCritical) {
      setShake(true)
      lastCriticalIdRef.current = latest.id
      const t = setTimeout(() => setShake(false), 600)
      return () => clearTimeout(t)
    }
  }, [items])

  useEffect(() => {
    if (unreadCount > lastCountRef.current) {
      setPulse(true)
      const t = setTimeout(() => setPulse(false), 300)
      lastCountRef.current = unreadCount
      return () => clearTimeout(t)
    }
    lastCountRef.current = unreadCount
  }, [unreadCount])

  const displayCount = unreadCount > 99 ? '99+' : unreadCount.toString()

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        onClick={() => setPanelOpen(!panelOpen)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={panelOpen}
        aria-haspopup="dialog"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <Bell size={18} className={cn(shake && 'animate-bellShake origin-top')} />
        {unreadCount > 0 && (
          <span
            className={cn(
              'absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white',
              pulse && 'animate-badgePulse',
            )}
          >
            {displayCount}
          </span>
        )}
      </button>

      <NotificationPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        anchorRef={anchorRef}
      />
    </>
  )
}
