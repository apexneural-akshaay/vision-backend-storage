import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, MessageCircle, Mail } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { NotificationItem } from '@/types'
import { ALERT_ICONS, SEVERITY_META, alertCta } from '@/lib/alerts.helpers'
import { formatRelative } from '@/lib/formatters'
import { useNotificationsStore } from '@/stores/notifications.store'

interface NotificationRowProps {
  notif: NotificationItem
  onNavigate?: () => void
}

export const NotificationRow = ({ notif, onNavigate }: NotificationRowProps) => {
  const navigate = useNavigate()
  const markRead = useNotificationsStore(s => s.markRead)
  const removeById = useNotificationsStore(s => s.removeById)
  const Icon = ALERT_ICONS[notif.alert.type]
  const meta = SEVERITY_META[notif.alert.severity]
  const cta = alertCta(notif.alert)

  const touchStartX = useRef<number | null>(null)
  const [dx, setDx] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current == null) return
    const delta = e.touches[0].clientX - touchStartX.current
    if (delta < 0) setDx(Math.max(delta, -120))
  }
  const handleTouchEnd = () => {
    if (dx < -60) {
      setDx(-120)
      setRevealed(true)
    } else {
      setDx(0)
      setRevealed(false)
    }
    touchStartX.current = null
  }

  const open = () => {
    markRead(notif.id)
    navigate(cta.path)
    onNavigate?.()
  }

  return (
    <div className="relative overflow-hidden">
      {/* Action reveal (mobile swipe) */}
      <div className="absolute inset-y-0 right-0 flex items-stretch">
        <button
          type="button"
          onClick={() => markRead(notif.id)}
          className="flex w-14 items-center justify-center bg-emerald-500 text-white cursor-pointer"
          aria-label="Mark as read"
        >
          <Check size={18} />
        </button>
        <button
          type="button"
          onClick={() => removeById(notif.id)}
          className="flex w-14 items-center justify-center bg-gray-500 text-white cursor-pointer"
          aria-label="Dismiss"
        >
          <span className="text-xl leading-none">×</span>
        </button>
      </div>

      <button
        type="button"
        onClick={revealed ? () => { setRevealed(false); setDx(0) } : open}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ transform: `translateX(${dx}px)` }}
        className={cn(
          'flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-transform duration-150',
          'min-h-[64px]',
          notif.read
            ? 'bg-white dark:bg-gray-900 border-l-4 border-l-transparent hover:bg-gray-50 dark:hover:bg-gray-800'
            : 'bg-brand-50/60 dark:bg-brand-500/5 border-l-4 border-l-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10',
        )}
      >
        {!notif.read && (
          <span
            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500"
            aria-label="Unread"
          />
        )}

        <div
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
            meta.bgClass,
          )}
        >
          <Icon size={16} className={meta.iconClass} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-50">
              {notif.alert.title}
            </p>
            <span className="shrink-0 text-[11px] text-gray-400">
              {formatRelative(notif.createdAt)}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
            {[notif.alert.cameraName, notif.alert.zoneName].filter(Boolean).join(' · ')}
          </p>
          {(notif.channels.whatsapp || notif.channels.email) && (
            <div className="mt-1.5 flex items-center gap-1.5">
              {notif.channels.whatsapp && (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-medium',
                    notif.channels.whatsapp.failed
                      ? 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300'
                      : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
                  )}
                  title={notif.channels.whatsapp.failed ? 'WhatsApp failed' : 'WhatsApp sent'}
                >
                  <MessageCircle size={10} />
                  {notif.channels.whatsapp.failed ? '✗' : '✓'}
                </span>
              )}
              {notif.channels.email?.sent && (
                <span
                  className="inline-flex items-center gap-0.5 rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                  title="Email sent"
                >
                  <Mail size={10} />✓
                </span>
              )}
            </div>
          )}
        </div>
      </button>
    </div>
  )
}
