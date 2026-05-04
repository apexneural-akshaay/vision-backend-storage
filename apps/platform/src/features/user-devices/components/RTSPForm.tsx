import { useState, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Button, Input, Select } from '@/components/user-shared'
import { MacChannelPicker } from './MacChannelPicker'
import { ConnectionTestPanel } from './ConnectionTestPanel'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import type { Camera } from '@/types'

const FLOOR_OPTIONS = [
  'Ground Floor', 'Mezzanine', 'First Floor', 'Second Floor',
  'Third Floor', 'Fourth Floor', 'Basement B1', 'Basement B2', 'Rooftop',
]

const VIEW_ANGLE_OPTIONS = [60, 75, 90, 100, 110, 120, 130, 140, 160, 180]

const schema = z.object({
  streamUrl:    z.string().min(1, 'Stream URL is required').regex(/^rtsp:\/\//, 'Must start with rtsp://'),
  username:     z.string().optional(),
  password:     z.string().optional(),
  name:         z.string().min(2, 'Camera name is required'),
  floor:        z.string().optional(),
  cameraTag:    z.string().optional(),
  mountAngle:   z.coerce.number().min(0).max(359).optional(),
  viewAngle:    z.coerce.number().min(30).max(360).optional(),
  coverageArea: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface RTSPFormProps {
  defaultMacId?: string
  defaultChannel?: number
  onAdded: (cam: Camera) => void
}

export const RTSPForm = ({ defaultMacId, defaultChannel, onAdded }: RTSPFormProps) => {
  const { macs } = useRoleScope()
  const firstMac = macs[0]
  const cameras = useCamerasStore(s => s.cameras)
  const addCamera = useCamerasStore(s => s.addCamera)
  const updateMac = useHierarchyStore(s => s.updateMac)

  const [macId, setMacId] = useState(defaultMacId ?? firstMac?.id ?? '')
  const [step, setStep] = useState<'form' | 'test'>('form')
  const [physicalOpen, setPhysicalOpen] = useState(false)

  const availableChannels = useMemo(() => {
    const used = new Set(cameras.filter(c => c.macId === macId).map(c => c.channelNumber))
    return Array.from({ length: 16 }, (_, i) => i + 1).filter(ch => !used.has(ch))
  }, [cameras, macId])

  const [channel, setChannel] = useState(defaultChannel ?? availableChannels[0] ?? 1)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { streamUrl: '', username: '', password: '', name: '' },
  })

  const streamUrl = watch('streamUrl')

  const handleAdd = () => {
    const mac = macs.find(m => m.id === macId)
    if (!mac) return
    const v = watch()
    const id = addCamera({
      macId: mac.id,
      branchId: mac.branchId,
      regionId: mac.regionId,
      orgId: mac.orgId,
      channelNumber: channel,
      name: v.name,
      sourceType: 'rtsp',
      streamUrl: v.streamUrl,
      status: 'online',
      lastSeen: new Date(),
      resolution: '1080p',
      fps: 25,
      thumbnailUrl: '/mock/cam-1.jpg',
      zones: [],
      ptzEnabled: false,
      floor:        v.floor        || undefined,
      cameraTag:    v.cameraTag    || undefined,
      mountAngle:   v.mountAngle   !== undefined ? Number(v.mountAngle)  : undefined,
      viewAngle:    v.viewAngle    !== undefined ? Number(v.viewAngle)   : undefined,
      coverageArea: v.coverageArea || undefined,
    })
    updateMac(mac.id, { cameraCount: mac.cameraCount + 1 })
    const cam = useCamerasStore.getState().cameras.find(c => c.id === id)
    if (cam) onAdded(cam)
  }

  if (step === 'test') {
    return (
      <ConnectionTestPanel
        url={streamUrl}
        onBack={() => setStep('form')}
        onConfirm={handleAdd}
      />
    )
  }

  return (
    <form
      onSubmit={handleSubmit(() => setStep('test'))}
      className="flex flex-col gap-4"
      noValidate
    >
      <MacChannelPicker
        macId={macId}
        channel={channel}
        onMacChange={id => {
          setMacId(id)
          const used = new Set(cameras.filter(c => c.macId === id).map(c => c.channelNumber))
          const firstFree = Array.from({ length: 16 }, (_, i) => i + 1).find(ch => !used.has(ch))
          if (firstFree) setChannel(firstFree)
        }}
        onChannelChange={setChannel}
      />

      <Input
        label="RTSP stream URL"
        placeholder="rtsp://192.168.1.101:554/stream1"
        error={errors.streamUrl?.message}
        {...register('streamUrl')}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Username"
          placeholder="admin"
          autoComplete="username"
          error={errors.username?.message}
          {...register('username')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
      </div>

      <Input
        label="Camera name"
        placeholder="Main Entrance"
        error={errors.name?.message}
        {...register('name')}
      />

      {/* Physical Setup — collapsible */}
      <div className="rounded-lg border border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={() => setPhysicalOpen(o => !o)}
          className="flex w-full items-center justify-between px-3 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
        >
          <span>Physical setup <span className="ml-1 text-xs font-normal text-gray-400">(optional)</span></span>
          {physicalOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        {physicalOpen && (
          <div className="flex flex-col gap-3 border-t border-gray-200 dark:border-gray-700 px-3 pb-3 pt-3">
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Floor"
                options={[
                  { value: '', label: 'Select floor…' },
                  ...FLOOR_OPTIONS.map(f => ({ value: f, label: f })),
                ]}
                {...register('floor')}
              />
              <Input
                label="Camera tag"
                placeholder="CAM-01"
                {...register('cameraTag')}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Mount angle (0–359°)"
                type="number"
                placeholder="180"
                error={errors.mountAngle?.message}
                {...register('mountAngle')}
              />
              <Select
                label="View angle (FOV)"
                options={[
                  { value: '', label: 'Select…' },
                  ...VIEW_ANGLE_OPTIONS.map(v => ({ value: String(v), label: `${v}°` })),
                ]}
                {...register('viewAngle')}
              />
            </div>
            <Input
              label="Coverage area"
              placeholder="Main entrance lobby, 12m × 6m"
              {...register('coverageArea')}
            />
          </div>
        )}
      </div>

      <div className="pt-1">
        <Button type="submit" fullWidth disabled={!macId}>
          Test connection →
        </Button>
      </div>
    </form>
  )
}
