import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/cn'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  title?: string
  heightClass?: string // e.g. "max-h-[90vh]"
}

export const BottomSheet = ({
  open,
  onClose,
  children,
  title,
  heightClass = 'max-h-[90vh]',
}: BottomSheetProps) => {
  const sheetRef = useRef<HTMLDivElement>(null)
  const startY = useRef<number | null>(null)
  const currentY = useRef(0)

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

  const handleTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY
    currentY.current = 0
  }
  const handleTouchMove = (e: React.TouchEvent) => {
    if (startY.current == null) return
    const dy = e.touches[0].clientY - startY.current
    if (dy > 0 && sheetRef.current) {
      currentY.current = dy
      sheetRef.current.style.transform = `translateY(${dy}px)`
    }
  }
  const handleTouchEnd = () => {
    if (!sheetRef.current) return
    const h = sheetRef.current.getBoundingClientRect().height
    if (currentY.current > h * 0.3) {
      onClose()
    }
    sheetRef.current.style.transform = ''
    startY.current = null
    currentY.current = 0
  }

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'absolute inset-x-0 bottom-0 flex flex-col rounded-t-2xl bg-white dark:bg-gray-900 shadow-elevated',
          'animate-toastSlideUp transition-transform',
          heightClass,
        )}
      >
        <div
          className="flex justify-center pt-3 pb-2 cursor-grab"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="h-1 w-8 rounded-full bg-gray-300 dark:bg-gray-700" />
        </div>
        {title && (
          <div className="px-5 pb-3 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-50">{title}</h2>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto safe-pb">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
