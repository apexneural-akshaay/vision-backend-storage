import { useState, useMemo } from 'react'
import { Search, ArrowDownAZ, Camera as CameraIcon } from 'lucide-react'
import { Input, Select, EmptyState } from '@/components/user-shared'
import { LiveTile } from './LiveTile'
import { useCamerasStore } from '@/stores/cameras.store'
import { useAlertsStore } from '@/stores/alerts.store'
import type { Camera, MacDevice } from '@/types'

type SortKey = 'channel' | 'status' | 'name' | 'alerts'
type FilterKey = 'all' | 'online' | 'offline_degraded' | 'with_alerts'

interface LiveGrid16Props {
  mac: MacDevice
}

export const LiveGrid16 = ({ mac }: LiveGrid16Props) => {
  const allCameras = useCamerasStore(s => s.cameras)
  const cameras = useMemo(() => allCameras.filter(c => c.macId === mac.id), [allCameras, mac.id])
  const zones = useCamerasStore(s => s.zones)
  const alerts = useAlertsStore(s => s.alerts)

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('channel')
  const [filter, setFilter] = useState<FilterKey>('all')

  const alertCountByCamera = useMemo(() => {
    const map = new Map<string, number>()
    for (const a of alerts) {
      if (a.status !== 'active' || !a.cameraId) continue
      map.set(a.cameraId, (map.get(a.cameraId) ?? 0) + 1)
    }
    return map
  }, [alerts])

  const visible: Camera[] = useMemo(() => {
    let result = cameras
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter(c => c.name.toLowerCase().includes(q))
    }
    if (filter === 'online') result = result.filter(c => c.status === 'online')
    if (filter === 'offline_degraded') result = result.filter(c => c.status !== 'online')
    if (filter === 'with_alerts') result = result.filter(c => (alertCountByCamera.get(c.id) ?? 0) > 0)

    return [...result].sort((a, b) => {
      if (sort === 'channel') return a.channelNumber - b.channelNumber
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'status') return a.status.localeCompare(b.status)
      if (sort === 'alerts')
        return (alertCountByCamera.get(b.id) ?? 0) - (alertCountByCamera.get(a.id) ?? 0)
      return 0
    })
  }, [cameras, search, sort, filter, alertCountByCamera])

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-[180px] flex-1 md:max-w-[280px]">
          <Input
            className="h-9"
            placeholder="Search cameras…"
            leftIcon={<Search size={14} />}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select
          className="h-9 max-w-[180px]"
          value={filter}
          onChange={e => setFilter(e.target.value as FilterKey)}
          options={[
            { value: 'all', label: 'All cameras' },
            { value: 'online', label: 'Online only' },
            { value: 'offline_degraded', label: 'Offline / degraded' },
            { value: 'with_alerts', label: 'With active alerts' },
          ]}
        />
        <Select
          className="h-9 max-w-[180px]"
          value={sort}
          onChange={e => setSort(e.target.value as SortKey)}
          leftIcon={<ArrowDownAZ size={14} />}
          options={[
            { value: 'channel', label: 'Channel order' },
            { value: 'status', label: 'Status (online first)' },
            { value: 'name', label: 'Name (A–Z)' },
            { value: 'alerts', label: 'Alerts (most first)' },
          ]}
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={CameraIcon}
          title="No cameras match"
          description="Try clearing search or filters."
        />
      ) : (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
          {visible.map(cam => {
            const camZones = zones.filter(z => z.cameraId === cam.id)
            return <LiveTile key={cam.id} camera={cam} zones={camZones} dense />
          })}
        </div>
      )}
    </div>
  )
}
