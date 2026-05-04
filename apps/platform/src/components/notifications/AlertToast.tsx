import { X } from 'lucide-react'
import toast, { type Toast } from 'react-hot-toast'
import { cn } from '@/lib/cn'
import { router } from '@/app/router'
import type { Alert } from '@/types'
import { ALERT_ICONS, SEVERITY_META, alertCta, toastDurationFor } from '@/lib/alerts.helpers'
import { formatRelative } from '@/lib/formatters'

interface AlertToastProps {
  t: Toast
  alert: Alert
}

export const AlertToast = ({ t, alert }: AlertToastProps) => {
  const Icon = ALERT_ICONS[alert.type]
  const meta = SEVERITY_META[alert.severity]
  const cta = alertCta(alert)
  const duration = toastDurationFor(alert.severity)

  const go = () => {
    router.navigate(cta.path)
    toast.dismiss(t.id)
  }

  return (
    <div
      role="alert"
      aria-live={alert.severity === 'critical' ? 'assertive' : 'polite'}
      className={cn(
        'pointer-events-auto relative flex w-[calc(100vw-32px)] max-w-[380px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-elevated dark:border-gray-800 dark:bg-gray-900 md:w-[380px]',
        t.visible ? 'animate-toastSlideUp md:animate-toastSlideRight' : 'animate-toastFadeOut',
      )}
    >
      <div className={cn('w-1 shrink-0', meta.barClass)} aria-hidden="true" />

      <div className="min-w-0 flex-1 p-3">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
              meta.bgClass,
            )}
          >
            <Icon size={18} className={meta.iconClass} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">
              {alert.title}
            </p>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {[alert.cameraName, alert.zoneName, formatRelative(alert.timestamp)]
                .filter(Boolean)
                .join(' · ')}
            </p>

            <button
              type="button"
              onClick={go}
              className="mt-2 inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-600"
            >
              {cta.label}
            </button>
          </div>

          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            aria-label="Dismiss notification"
            className="ml-1 cursor-pointer rounded-md p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={14} />
          </button>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gray-100 dark:bg-gray-800">
          <div
            className={cn('h-full origin-left', meta.barClass, 'animate-progressShrink')}
            style={{ animationDuration: `${duration}ms` }}
          />
        </div>
      </div>
    </div>
  )
}

export const showAlertToast = (alert: Alert) => {
  const duration = toastDurationFor(alert.severity)
  return toast.custom(t => <AlertToast t={t} alert={alert} />, {
    duration,
    id: `alert-${alert.id}`,
  })
}
