import { useState, useEffect } from 'react'
import { WifiOff } from 'lucide-react'
import { cn } from '@/lib/cn'

export const OfflineBanner = () => {
  const [offline, setOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const on  = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  if (!offline) return null

  return (
    <div
      className={cn(
        'fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2',
        'bg-amber-500 px-4 py-2 text-sm font-medium text-white',
      )}
    >
      <WifiOff size={14} />
      No internet connection — changes may not be saved
    </div>
  )
}
