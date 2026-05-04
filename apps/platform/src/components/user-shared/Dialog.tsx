import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

interface DialogProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children: ReactNode
  /** On mobile: full-screen bottom sheet. On desktop: centered modal. */
  mobileFullscreen?: boolean
  size?: 'sm' | 'md' | 'lg' | 'xl'
  footer?: ReactNode
  hideCloseButton?: boolean
}

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
}

export const Dialog = ({
  open,
  onClose,
  title,
  description,
  children,
  mobileFullscreen = true,
  size = 'md',
  footer,
  hideCloseButton,
}: DialogProps) => {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative flex w-full flex-col bg-white dark:bg-gray-900 shadow-elevated',
          mobileFullscreen
            ? 'max-h-[95vh] rounded-t-2xl md:max-h-[85vh] md:rounded-xl'
            : 'mx-4 max-h-[85vh] rounded-xl',
          'md:w-full',
          sizes[size],
        )}
      >
        {(title || !hideCloseButton) && (
          <div className="flex items-start justify-between gap-4 border-b border-gray-200 dark:border-gray-800 px-5 py-4">
            <div className="min-w-0">
              {title && (
                <h2 className="text-base font-semibold text-gray-900 dark:text-gray-50">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {description}
                </p>
              )}
            </div>
            {!hideCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="border-t border-gray-200 dark:border-gray-800 px-5 py-3 safe-pb">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
