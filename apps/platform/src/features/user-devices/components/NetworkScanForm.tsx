import { useState, useRef } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Button, Select } from '@/components/user-shared'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import type { Camera } from '@/types'

interface Found {
  id: string
  ip: string
  model: string
  resolution: Camera['resolution']
}

const MODELS = ['Hikvision DS-2CD', 'Dahua IPC-HFW', 'Axis M30', 'Reolink RLC', 'Generic ONVIF']

interface NetworkScanFormProps {
  defaultMacId?: string
  onAdded: (cams: Camera[]) => void
}

export const NetworkScanForm = ({ defaultMacId, onAdded }: NetworkScanFormProps) => {
  const { macs } = useRoleScope()
  const addCamera = useCamerasStore(s => s.addCamera)
  const updateMac = useHierarchyStore(s => s.updateMac)
  const cameras = useCamerasStore(s => s.cameras)

  const [macId, setMacId] = useState(defaultMacId ?? macs[0]?.id ?? '')
  const [scanning, setScanning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [found, setFound] = useState<Found[]>([])
  const progressRef = useRef(0)

  const scan = async () => {
    setScanning(true)
    setFound([])
    setProgress(0)
    progressRef.current = 0
    const tick = setInterval(() => {
      progressRef.current = Math.min(progressRef.current + 5, 95)
      setProgress(progressRef.current)
    }, 90)
    await new Promise(r => setTimeout(r, 2000))
    clearInterval(tick)
    setProgress(100)
    const count = 2 + Math.floor(Math.random() * 4)
    const list: Found[] = Array.from({ length: count }, (_, i) => ({
      id: `scan-${Date.now()}-${i}`,
      ip: `192.168.1.${100 + i * 4 + Math.floor(Math.random() * 3)}`,
      model: MODELS[Math.floor(Math.random() * MODELS.length)],
      resolution: Math.random() < 0.5 ? '1080p' : '720p',
    }))
    setFound(list)
    setScanning(false)
  }

  const nextChannel = () => {
    const used = new Set(cameras.filter(c => c.macId === macId).map(c => c.channelNumber))
    return Array.from({ length: 16 }, (_, i) => i + 1).find(ch => !used.has(ch)) ?? 1
  }

  const addOne = (f: Found) => {
    const mac = macs.find(m => m.id === macId)
    if (!mac) return
    const ch = nextChannel()
    const id = addCamera({
      macId: mac.id,
      branchId: mac.branchId,
      regionId: mac.regionId,
      orgId: mac.orgId,
      channelNumber: ch,
      name: `${f.model} @ ${f.ip}`,
      sourceType: 'scan',
      streamUrl: `rtsp://${f.ip}:554/live`,
      status: 'online',
      lastSeen: new Date(),
      resolution: f.resolution,
      fps: 15,
      thumbnailUrl: '/mock/cam-3.jpg',
      zones: [],
      ptzEnabled: false,
    })
    updateMac(mac.id, { cameraCount: mac.cameraCount + 1 })
    const cam = useCamerasStore.getState().cameras.find(x => x.id === id)
    if (cam) onAdded([cam])
    setFound(prev => prev.filter(x => x.id !== f.id))
  }

  const addAll = () => {
    const mac = macs.find(m => m.id === macId)
    if (!mac) return
    const cams: Camera[] = []
    found.forEach(f => {
      const ch = nextChannel()
      const id = addCamera({
        macId: mac.id,
        branchId: mac.branchId,
        regionId: mac.regionId,
        orgId: mac.orgId,
        channelNumber: ch,
        name: `${f.model} @ ${f.ip}`,
        sourceType: 'scan',
        streamUrl: `rtsp://${f.ip}:554/live`,
        status: 'online',
        lastSeen: new Date(),
        resolution: f.resolution,
        fps: 15,
        thumbnailUrl: '/mock/cam-3.jpg',
        zones: [],
        ptzEnabled: false,
      })
      const cam = useCamerasStore.getState().cameras.find(x => x.id === id)
      if (cam) cams.push(cam)
    })
    updateMac(mac.id, { cameraCount: mac.cameraCount + cams.length })
    setFound([])
    onAdded(cams)
  }

  return (
    <div className="flex flex-col gap-4">
      <Select
        label="Mac unit"
        value={macId}
        onChange={e => setMacId(e.target.value)}
        options={macs.map(m => ({ value: m.id, label: m.displayName }))}
      />

      <p className="text-sm text-gray-500 dark:text-gray-400">
        Scan your local network for ONVIF-compatible cameras.
      </p>

      <Button
        onClick={scan}
        leftIcon={scanning ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
        disabled={scanning || !macId}
        variant="secondary"
      >
        {scanning ? `Scanning ${progress}%` : 'Scan network'}
      </Button>

      {scanning && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            className="h-full bg-brand-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {found.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
              Found {found.length} device{found.length > 1 ? 's' : ''}
            </p>
            <Button size="sm" variant="ghost" onClick={addAll}>
              Add all
            </Button>
          </div>
          <ul className="flex flex-col gap-2 max-h-72 overflow-y-auto">
            {found.map(f => (
              <li
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 dark:border-gray-800 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-50">
                    {f.model}
                  </p>
                  <p className="text-xs text-gray-500">
                    {f.ip} · {f.resolution}
                  </p>
                </div>
                <Button size="sm" onClick={() => addOne(f)}>
                  Add
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
