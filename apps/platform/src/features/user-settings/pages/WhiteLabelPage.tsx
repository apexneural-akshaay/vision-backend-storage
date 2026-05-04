import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card, CardBody, CardHeader, CardTitle, Button, Input } from '@/components/user-shared'
import { useWhiteLabelStore, type WhiteLabelSettings } from '@/stores/whiteLabel.store'
import { generateBrandPalette, applyBrandPalette } from '@/lib/colorUtils'

const PRESET_COLORS = [
  { label: 'Indigo',  hex: '#6366f1' },
  { label: 'Violet',  hex: '#7c3aed' },
  { label: 'Blue',    hex: '#2563eb' },
  { label: 'Cyan',    hex: '#0891b2' },
  { label: 'Teal',    hex: '#0d9488' },
  { label: 'Green',   hex: '#16a34a' },
  { label: 'Lime',    hex: '#65a30d' },
  { label: 'Amber',   hex: '#d97706' },
  { label: 'Orange',  hex: '#ea580c' },
  { label: 'Rose',    hex: '#e11d48' },
]

const PALETTE_SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const

export const WhiteLabelPage = () => {
  const { settings, update } = useWhiteLabelStore()
  const [local, setLocal] = useState<WhiteLabelSettings>({ ...settings })

  const patch = (updates: Partial<WhiteLabelSettings>) => setLocal(p => ({ ...p, ...updates }))

  const livePreviewPalette = generateBrandPalette(local.primaryHex)

  const handleColorChange = (hex: string) => {
    patch({ primaryHex: hex })
    applyBrandPalette(generateBrandPalette(hex))
  }

  const save = (section: string, fields: Partial<WhiteLabelSettings>) => {
    update(fields)
    toast.success(`${section} saved`)
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">

      {/* Brand Identity */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Identity</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="flex flex-col gap-4">
            <Input
              label="Platform name"
              placeholder="Vision Platform"
              value={local.platformName}
              onChange={e => patch({ platformName: e.target.value })}
            />
            <Input
              label="Tagline"
              placeholder="Intelligent Security Management"
              value={local.tagline}
              onChange={e => patch({ tagline: e.target.value })}
            />
          </div>
          {/* Live preview */}
          <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/50">
            <p className="mb-2 text-xs font-medium text-gray-500">Preview</p>
            <div className="flex items-center gap-2">
              {local.logoUrl ? (
                <img src={local.logoUrl} alt="logo" className="h-8 w-8 rounded-lg object-contain" onError={e => (e.currentTarget.style.display='none')} />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
                  <ShieldCheck size={16} />
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">
                  {local.platformName || 'Vision Platform'}
                </p>
                {local.tagline && (
                  <p className="text-[11px] text-gray-500">{local.tagline}</p>
                )}
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save('Brand Identity', { platformName: local.platformName, tagline: local.tagline })}>
              Save
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Logo & Favicon */}
      <Card>
        <CardHeader>
          <CardTitle>Logo &amp; Favicon</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="flex flex-col gap-4">
            <div>
              <Input
                label="Logo URL"
                placeholder="https://yourcompany.com/logo.png"
                value={local.logoUrl}
                onChange={e => patch({ logoUrl: e.target.value })}
              />
              <p className="mt-1 text-xs text-gray-400">Recommended: square PNG or SVG, min 64×64px. Shown in sidebar and login page.</p>
            </div>
            {local.logoUrl && (
              <div className="flex items-center gap-3">
                <img
                  src={local.logoUrl}
                  alt="Logo preview"
                  className="h-12 w-12 rounded-lg border border-gray-200 object-contain p-1 dark:border-gray-700"
                  onError={e => { e.currentTarget.src = ''; e.currentTarget.style.display = 'none' }}
                />
                <span className="text-xs text-gray-500">Logo preview</span>
              </div>
            )}
            <div>
              <Input
                label="Favicon URL"
                placeholder="https://yourcompany.com/favicon.ico"
                value={local.faviconUrl}
                onChange={e => patch({ faviconUrl: e.target.value })}
              />
              <p className="mt-1 text-xs text-gray-400">Browser tab icon. Applied immediately on save.</p>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save('Logo & Favicon', { logoUrl: local.logoUrl, faviconUrl: local.faviconUrl })}>
              Save
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Brand Color */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Color</CardTitle>
        </CardHeader>
        <CardBody>
          {/* Preset chips */}
          <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Presets</p>
          <div className="mb-4 flex flex-wrap gap-2">
            {PRESET_COLORS.map(p => (
              <button
                key={p.hex}
                type="button"
                title={p.label}
                onClick={() => handleColorChange(p.hex)}
                className="group relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full ring-offset-2 transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                style={{ backgroundColor: p.hex }}
                aria-label={p.label}
              >
                {local.primaryHex.toLowerCase() === p.hex.toLowerCase() && (
                  <span className="text-white text-xs font-bold">✓</span>
                )}
              </button>
            ))}
          </div>

          {/* Custom hex + color picker */}
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Input
                label="Custom hex color"
                placeholder="#6366f1"
                value={local.primaryHex}
                onChange={e => {
                  const v = e.target.value
                  patch({ primaryHex: v })
                  if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                    applyBrandPalette(generateBrandPalette(v))
                  }
                }}
              />
            </div>
            <div className="mb-0.5">
              <input
                type="color"
                value={local.primaryHex.match(/^#[0-9a-fA-F]{6}$/) ? local.primaryHex : '#6366f1'}
                onChange={e => handleColorChange(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-gray-300 bg-white p-0.5 dark:border-gray-700 dark:bg-gray-900"
                aria-label="Pick brand color"
              />
            </div>
          </div>

          {/* Palette preview */}
          <div className="mt-4">
            <p className="mb-2 text-xs font-medium text-gray-500">Generated palette</p>
            <div className="flex rounded-lg overflow-hidden">
              {PALETTE_SHADES.map(shade => (
                <div
                  key={shade}
                  className="flex-1 flex flex-col items-center gap-1 py-2"
                  style={{ backgroundColor: livePreviewPalette[shade] }}
                  title={`${shade}: ${livePreviewPalette[shade]}`}
                >
                  <span className="text-[9px] font-medium" style={{ color: shade < 400 ? '#374151' : '#f9fafb' }}>
                    {shade}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Button onClick={() => save('Brand Color', { primaryHex: local.primaryHex })}>
              Save &amp; Apply
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Contact Info */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Info</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="flex flex-col gap-4">
            <Input
              label="Support email"
              type="email"
              placeholder="support@yourcompany.com"
              value={local.supportEmail}
              onChange={e => patch({ supportEmail: e.target.value })}
            />
            <Input
              label="Website URL"
              type="url"
              placeholder="https://yourcompany.com"
              value={local.websiteUrl}
              onChange={e => patch({ websiteUrl: e.target.value })}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => save('Contact Info', { supportEmail: local.supportEmail, websiteUrl: local.websiteUrl })}>
              Save
            </Button>
          </div>
        </CardBody>
      </Card>

    </div>
  )
}
