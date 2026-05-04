import { useState, useRef, useCallback } from 'react'
import { SOSConfirmDialog } from './SOSConfirmDialog'

const LONG_PRESS_MS = 1500

export const SOSButton = () => {
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef   = useRef<number | null>(null)
  const startRef = useRef<number>(0)
  const pointerTypeRef = useRef<string>('mouse')

  const cancelPress = useCallback(() => {
    if (timerRef.current)  { clearTimeout(timerRef.current);    timerRef.current = null }
    if (rafRef.current)    { cancelAnimationFrame(rafRef.current); rafRef.current = null }
    setProgress(0)
  }, [])

  const startPress = useCallback((e: React.PointerEvent) => {
    pointerTypeRef.current = e.pointerType
    // Desktop mouse: single click → open confirm dialog immediately
    if (e.pointerType === 'mouse') {
      setOpen(true)
      return
    }
    // Touch: require 1.5 s hold
    startRef.current = Date.now()
    const tick = () => {
      const elapsed = Date.now() - startRef.current
      const p = Math.min(elapsed / LONG_PRESS_MS, 1)
      setProgress(p)
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setProgress(0)
        setOpen(true)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  // Circumference of r=16 circle ≈ 100.5
  const circumference = 2 * Math.PI * 16
  const dashOffset = circumference * (1 - progress)

  return (
    <>
      <button
        type="button"
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onPointerCancel={cancelPress}
        className="relative flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white font-bold text-xs shadow-lg cursor-pointer hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 select-none"
        aria-label="Emergency SOS — hold 1.5 s on mobile"
      >
        <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-40" />
        SOS
        {progress > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 -rotate-90"
            viewBox="0 0 40 40"
            width="40"
            height="40"
          >
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="white"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-none"
            />
          </svg>
        )}
      </button>
      <SOSConfirmDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}
