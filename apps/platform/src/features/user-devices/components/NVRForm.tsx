import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Input, Select } from '@/components/user-shared'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import type { Camera } from '@/types'

const schema = z.object({
  host: z.string().min(1, 'Host is required'),
  port: z.coerce.number().int().positive().default(554),
  username: z.string().optional(),
  password: z.string().optional(),
  prefix: z.string().default('NVR-CH'),
})

type FormValues = z.infer<typeof schema>

interface DiscoveredChannel {
  id: number
  name: string
  resolution: Camera['resolution']
}

interface NVRFormProps {
  defaultMacId?: string
  onAdded: (cams: Camera[]) => void
}

export const NVRForm = ({ defaultMacId, onAdded }: NVRFormProps) => {
  const { macs } = useRoleScope()
  const addCamera = useCamerasStore(s => s.addCamera)
  const updateMac = useHierarchyStore(s => s.updateMac)
  const cameras = useCamerasStore(s => s.cameras)

  const [macId, setMacId] = useState(defaultMacId ?? macs[0]?.id ?? '')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { host: '', port: 554, username: '', password: '', prefix: 'NVR-CH' },
  })

  const [discovering, setDiscovering] = useState(false)
  const [channels, setChannels] = useState<DiscoveredChannel[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [adding, setAdding] = useState(false)

  const discover = async (values: FormValues) => {
    if (!values.host) return
    setDiscovering(true)
    setChannels([])
    setSelected(new Set())
    await new Promise(r => setTimeout(r, 2200))
    const count = 3 + Math.floor(Math.random() * 6)
    const found: DiscoveredChannel[] = Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: `${values.prefix}${i + 1}`,
      resolution: Math.random() < 0.5 ? '1080p' : '720p',
    }))
    setChannels(found)
    setSelected(new Set(found.map(f => f.id)))
    setDiscovering(false)
  }

  const toggle = (id: number) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const addSelected = async () => {
    const mac = macs.find(m => m.id === macId)
    if (!mac) return
    const host = watch('host')
    const port = watch('port') || 554
    if (selected.size === 0) return
    setAdding(true)

    const used = new Set(cameras.filter(c => c.macId === macId).map(c => c.channelNumber))
    const availableChannels = Array.from({ length: 16 }, (_, i) => i + 1).filter(ch => !used.has(ch))

    const added: Camera[] = []
    let nextIdx = 0
    channels
      .filter(c => selected.has(c.id))
      .forEach(c => {
        const channel = availableChannels[nextIdx++]
        if (!channel) return
        const id = addCamera({
          macId: mac.id,
          branchId: mac.branchId,
          regionId: mac.regionId,
          orgId: mac.orgId,
          channelNumber: channel,
          name: c.name,
          sourceType: 'nvr',
          streamUrl: `rtsp://${host}:${port}/ch${c.id}`,
          status: 'online',
          lastSeen: new Date(),
          resolution: c.resolution,
          fps: 15,
          thumbnailUrl: '/mock/cam-2.jpg',
          zones: [],
          ptzEnabled: false,
        })
        const cam = useCamerasStore.getState().cameras.find(x => x.id === id)
        if (cam) added.push(cam)
      })
    updateMac(mac.id, { cameraCount: mac.cameraCount + added.length })
    setAdding(false)
    onAdded(added)
  }

  return (
    <form onSubmit={handleSubmit(discover)} className="flex flex-col gap-4" noValidate>
      <Select
        label="Mac unit"
        value={macId}
        onChange={e => setMacId(e.target.value)}
        options={macs.map(m => ({ value: m.id, label: m.displayName }))}
      />

      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <Input
            label="Host / IP"
            placeholder="192.168.1.50"
            error={errors.host?.message}
            {...register('host')}
          />
        </div>
        <Input
          label="Port"
          type="number"
          placeholder="554"
          error={errors.port?.message as string}
          {...register('port')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input label="Username" placeholder="admin" {...register('username')} />
        <Input label="Password" type="password" {...register('password')} />
      </div>

      <Input label="Name prefix" placeholder="NVR-CH" {...register('prefix')} />

      <Button type="submit" variant="secondary" loading={discovering}>
        {discovering ? 'Discovering channels…' : 'Discover channels'}
      </Button>

      {channels.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-gray-200 dark:border-gray-800 p-3">
          <p className="text-xs font-medium text-gray-500">
            Found {channels.length} channel{channels.length > 1 ? 's' : ''}
          </p>
          <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto">
            {channels.map(c => (
              <li key={c.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
                  <input
                    type="checkbox"
                    checked={selected.has(c.id)}
                    onChange={() => toggle(c.id)}
                    className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                  />
                  <span className="flex-1 font-medium text-gray-900 dark:text-gray-50">
                    {c.name}
                  </span>
                  <span className="text-xs text-gray-500">{c.resolution}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-2">
        <Button
          type="button"
          onClick={addSelected}
          disabled={selected.size === 0 || !macId}
          loading={adding}
          fullWidth
        >
          {selected.size > 0
            ? `Add ${selected.size} camera${selected.size > 1 ? 's' : ''}`
            : 'Select channels to add'}
        </Button>
      </div>
    </form>
  )
}
