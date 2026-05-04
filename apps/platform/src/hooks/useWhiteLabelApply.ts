import { useEffect } from 'react'
import { useWhiteLabelStore } from '@/stores/whiteLabel.store'
import { generateBrandPalette, applyBrandPalette } from '@/lib/colorUtils'

export const useWhiteLabelApply = () => {
  const settings = useWhiteLabelStore(s => s.settings)

  useEffect(() => {
    // Brand color
    applyBrandPalette(generateBrandPalette(settings.primaryHex))
  }, [settings.primaryHex])

  useEffect(() => {
    // Page title
    document.title = settings.platformName || 'Vision Platform'
  }, [settings.platformName])

  useEffect(() => {
    // Favicon
    if (!settings.faviconUrl) return
    let link = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = settings.faviconUrl
  }, [settings.faviconUrl])
}
