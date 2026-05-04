export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return [h * 360, s * 100, l * 100]
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100; l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const val = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * Math.max(0, Math.min(1, val))).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

export type BrandPalette = Record<number, string>

export function generateBrandPalette(primaryHex: string): BrandPalette {
  if (!/^#[0-9a-fA-F]{6}$/.test(primaryHex)) primaryHex = '#6366f1'
  const [r, g, b] = hexToRgb(primaryHex)
  const [h, s] = rgbToHsl(r, g, b)
  return {
    50:  hslToHex(h, Math.min(s * 0.25 + 5, 100), 97),
    100: hslToHex(h, Math.min(s * 0.45 + 3, 100), 93),
    200: hslToHex(h, Math.min(s * 0.65, 100),     84),
    300: hslToHex(h, Math.min(s * 0.80, 100),     73),
    400: hslToHex(h, Math.min(s * 0.92, 100),     63),
    500: primaryHex,
    600: hslToHex(h, Math.min(s + 5, 100),  44),
    700: hslToHex(h, Math.min(s + 8, 100),  37),
    800: hslToHex(h, Math.min(s + 10, 100), 29),
    900: hslToHex(h, Math.min(s + 12, 100), 22),
  }
}

export function applyBrandPalette(palette: BrandPalette): void {
  for (const [shade, hex] of Object.entries(palette)) {
    const [r, g, b] = hexToRgb(hex)
    document.documentElement.style.setProperty(`--c-brand-${shade}`, `${r} ${g} ${b}`)
  }
}
