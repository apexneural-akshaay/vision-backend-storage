import { useEffect } from 'react'
import { useUIStore } from '@/stores/user-ui.store'

export const useCommandPalette = () => {
  const setOpen = useUIStore(s => s.setCommandPaletteOpen)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!useUIStore.getState().commandPaletteOpen)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])
}
