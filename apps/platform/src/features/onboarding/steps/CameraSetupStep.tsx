import { useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/user-shared'
import { cn } from '@/lib/cn'
import { useCamerasStore } from '@/stores/cameras.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { LOCATION_NAMES } from '@/lib/locationNames'
import type { Industry } from '@/types'

interface CameraSetupStepProps {
  macId: string
  industry: Industry
  onNext: (count: number) => void
  onSkip: () => void
}

export const CameraSetupStep = ({ macId, industry, onNext, onSkip }: CameraSetupStepProps) => {
  const mac = useHierarchyStore(s => s.macs.find(m => m.id === macId))
  const addCamera = useCamerasStore(s => s.addCamera)
  const updateMac = useHierarchyStore(s => s.updateMac)

  // 6 slots for demo purposes (spec allows up to 16 but reducing for cleaner mock)
  const [slots, setSlots] = useState<string[]>(Array(6).fill(''))

  if (!mac) return null

  const applyTemplate = (template: Industry) => {
    setSlots(s => s.map((_, i) => LOCATION_NAMES[template][i] ?? ''))
  }

  const submit = () => {
    const configured = slots.filter(n => n.trim().length > 0)
    if (configured.length === 0) {
      toast.error('Name at least one camera or skip')
      return
    }
    slots.forEach((name, i) => {
      const trimmed = name.trim()
      if (!trimmed) return
      addCamera({
        macId: mac.id,
        branchId: mac.branchId,
        regionId: mac.regionId,
        orgId: mac.orgId,
        channelNumber: i + 1,
        name: trimmed,
        sourceType: 'rtsp',
        streamUrl: `rtsp://${mac.ipAddress}/ch${i + 1}`,
        status: 'online',
        lastSeen: new Date(),
        resolution: '1080p',
        fps: 25,
        thumbnailUrl: '/mock/cam-1.jpg',
        zones: [],
        ptzEnabled: false,
      })
    })
    updateMac(mac.id, { cameraCount: configured.length })
    onNext(configured.length)
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
          Name your cameras
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Give each camera a location-based name. Leave blank to skip a channel.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500">
          <Sparkles size={12} />
          Apply template:
        </span>
        {(['retail', 'warehouse', 'manufacturing'] as Industry[]).map(t => (
          <button
            key={t}
            type="button"
            onClick={() => applyTemplate(t)}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              'border-gray-200 bg-white text-gray-700 hover:border-brand-300 hover:text-brand-600',
              'dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-brand-500/50',
            )}
          >
            {t === 'manufacturing' ? 'Manufacturing' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-2">
        {slots.map((name, i) => (
          <li
            key={i}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-800"
          >
            <span className="w-14 shrink-0 rounded-md bg-gray-100 dark:bg-gray-800 px-2 py-1 text-center font-mono text-xs text-gray-600 dark:text-gray-300">
              CH {String(i + 1).padStart(2, '0')}
            </span>
            <input
              value={name}
              onChange={e => {
                const next = [...slots]
                next[i] = e.target.value
                setSlots(next)
              }}
              placeholder={LOCATION_NAMES[industry][i] ?? 'Camera location'}
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2 pt-2 md:flex-row-reverse md:gap-3">
        <Button
          onClick={submit}
          size="lg"
          rightIcon={<ArrowRight size={16} />}
          fullWidth
          className="md:flex-1"
        >
          Continue
        </Button>
        <Button variant="ghost" onClick={onSkip} size="lg" fullWidth className="md:flex-1">
          Skip for now
        </Button>
      </div>
    </div>
  )
}
