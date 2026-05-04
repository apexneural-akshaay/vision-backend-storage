import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Camera as CameraIcon, MonitorSmartphone, X } from 'lucide-react'
import { Button, EmptyState, Input, PageHeader, Select } from '@/components/user-shared'
import { CameraCard } from '../components/CameraCard'
import { AddCameraDialog } from '../components/AddCameraDialog'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useCamerasStore } from '@/stores/cameras.store'
import { useAlertsStore } from '@/stores/alerts.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { can } from '@/lib/roleGuard'
import type { Alert, AlertType, CameraStatus } from '@/types'

type SortKey = 'channel' | 'name' | 'status' | 'branch' | 'mac'

const ALERT_TYPE_LABELS: { value: AlertType; label: string }[] = [
  { value: 'ppe_violation',          label: 'PPE Violation' },
  { value: 'zone_intrusion',         label: 'Zone Intrusion' },
  { value: 'camera_offline',         label: 'Camera Offline' },
  { value: 'camera_stream_degraded', label: 'Stream Degraded' },
  { value: 'loitering',              label: 'Loitering' },
  { value: 'fire_smoke',             label: 'Fire / Smoke' },
  { value: 'crowd_density',          label: 'Crowd Density' },
  { value: 'vehicle_detected',       label: 'Vehicle Detected' },
  { value: 'fall_detected',          label: 'Fall Detected' },
  { value: 'perimeter_breach',       label: 'Perimeter Breach' },
  { value: 'tailgating',             label: 'Tailgating' },
  { value: 'wrong_direction',        label: 'Wrong Direction' },
  { value: 'manual_sos',             label: 'Manual SOS' },
]

export const DevicesPage = () => {
  const user = useAuthStore(s => s.user)
  const { regions, branches, macs, filterCameras } = useRoleScope()
  const cameras = useCamerasStore(s => s.cameras)
  const alerts = useAlertsStore(s => s.alerts)
  const scopedCameras = filterCameras(cameras)

  const [addOpen, setAddOpen] = useState(false)
  const [regionFilter, setRegionFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [macFilter, setMacFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<CameraStatus | ''>('')
  const [alertTypeFilter, setAlertTypeFilter] = useState<AlertType | ''>('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortKey>('branch')

  const hasAlertFilters = !!(alertTypeFilter || dateFrom || dateTo)

  const latestAlertByCameraId = useMemo(() => {
    const map = new Map<string, Alert>()
    const fromTs = dateFrom ? new Date(dateFrom).getTime() : 0
    const toTs = dateTo ? new Date(dateTo + 'T23:59:59').getTime() : Infinity
    for (const alert of alerts) {
      if (!alert.cameraId) continue
      const ts = new Date(alert.timestamp).getTime()
      if (ts < fromTs || ts > toTs) continue
      if (alertTypeFilter && alert.type !== alertTypeFilter) continue
      const existing = map.get(alert.cameraId)
      if (!existing || ts > new Date(existing.timestamp).getTime()) {
        map.set(alert.cameraId, alert)
      }
    }
    return map
  }, [alerts, alertTypeFilter, dateFrom, dateTo])

  const filtered = useMemo(() => {
    let result = scopedCameras
    if (regionFilter) result = result.filter(c => c.regionId === regionFilter)
    if (branchFilter) result = result.filter(c => c.branchId === branchFilter)
    if (macFilter) result = result.filter(c => c.macId === macFilter)
    if (statusFilter) result = result.filter(c => c.status === statusFilter)
    if (hasAlertFilters) result = result.filter(c => latestAlertByCameraId.has(c.id))
    const q = search.trim().toLowerCase()
    if (q) result = result.filter(c => c.name.toLowerCase().includes(q))
    const branchNameOf = (id: string) => branches.find(b => b.id === id)?.name ?? ''
    const macNameOf = (id: string) => macs.find(m => m.id === id)?.displayName ?? ''
    return [...result].sort((a, b) => {
      if (sort === 'channel') return a.channelNumber - b.channelNumber
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'status') return a.status.localeCompare(b.status)
      if (sort === 'mac') return macNameOf(a.macId).localeCompare(macNameOf(b.macId))
      if (sort === 'branch') return branchNameOf(a.branchId).localeCompare(branchNameOf(b.branchId))
      return 0
    })
  }, [scopedCameras, regionFilter, branchFilter, macFilter, statusFilter, hasAlertFilters, latestAlertByCameraId, search, sort, branches, macs])

  const canAdd = can(user?.role, 'manage_cameras')

  const branchesInScope = regionFilter
    ? branches.filter(b => b.regionId === regionFilter)
    : branches
  const macsInScope = branchFilter
    ? macs.filter(m => m.branchId === branchFilter)
    : regionFilter
      ? macs.filter(m => m.regionId === regionFilter)
      : macs

  const clearAlertFilters = () => {
    setAlertTypeFilter('')
    setDateFrom('')
    setDateTo('')
  }

  return (
    <div>
      <PageHeader back
        title="Cameras"
        description={`${filtered.length} of ${scopedCameras.length}`}
        actions={
          <div className="flex items-center gap-2">
            <Link to="/app/macs">
              <Button variant="secondary" leftIcon={<MonitorSmartphone size={16} />}>
                Mac Units
              </Button>
            </Link>
            {canAdd && (
              <Button leftIcon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
                Add Camera
              </Button>
            )}
          </div>
        }
      />

      {/* Primary filters */}
      <div className="grid grid-cols-1 gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:grid-cols-6 md:px-6">
        <div className="md:col-span-2">
          <Input
            placeholder="Search by name"
            leftIcon={<Search size={14} />}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {user?.role === 'Owner' && (
          <Select
            value={regionFilter}
            onChange={e => {
              setRegionFilter(e.target.value)
              setBranchFilter('')
              setMacFilter('')
            }}
            options={[
              { value: '', label: 'All regions' },
              ...regions.map(r => ({ value: r.id, label: r.name })),
            ]}
          />
        )}
        {(user?.role === 'Owner' || user?.role === 'RegionManager') && (
          <Select
            value={branchFilter}
            onChange={e => {
              setBranchFilter(e.target.value)
              setMacFilter('')
            }}
            options={[
              { value: '', label: 'All branches' },
              ...branchesInScope.map(b => ({ value: b.id, label: b.name })),
            ]}
          />
        )}
        <Select
          value={macFilter}
          onChange={e => setMacFilter(e.target.value)}
          options={[
            { value: '', label: 'All Macs' },
            ...macsInScope.map(m => ({ value: m.id, label: m.displayName })),
          ]}
        />
        <Select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as CameraStatus | '')}
          options={[
            { value: '', label: 'All statuses' },
            { value: 'online', label: 'Online' },
            { value: 'degraded', label: 'Degraded' },
            { value: 'offline', label: 'Offline' },
          ]}
        />
        <Select
          value={sort}
          onChange={e => setSort(e.target.value as SortKey)}
          options={[
            { value: 'branch', label: 'Sort: Branch' },
            { value: 'mac', label: 'Sort: Mac' },
            { value: 'channel', label: 'Sort: Channel' },
            { value: 'name', label: 'Sort: Name' },
            { value: 'status', label: 'Sort: Status' },
          ]}
        />
      </div>

      {/* Alert / date filters */}
      <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/60 px-4 py-2.5 md:px-6">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0">Alert filter:</span>
        <div className="w-44">
          <Select
            value={alertTypeFilter}
            onChange={e => setAlertTypeFilter(e.target.value as AlertType | '')}
            options={[
              { value: '', label: 'All alert types' },
              ...ALERT_TYPE_LABELS,
            ]}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-400 shrink-0">From</span>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 py-1.5 text-xs text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-400 shrink-0">To</span>
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 py-1.5 text-xs text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        {hasAlertFilters && (
          <button
            onClick={clearAlertFilters}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <X size={12} /> Clear
          </button>
        )}
        {hasAlertFilters && (
          <span className="text-xs text-gray-400">
            {filtered.length} camera{filtered.length !== 1 ? 's' : ''} with matching alerts
          </span>
        )}
      </div>

      <div className="p-4 md:p-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={CameraIcon}
            title={scopedCameras.length === 0 ? 'No cameras yet' : 'No cameras match your filters'}
            description={
              scopedCameras.length === 0
                ? 'Add your first camera to start monitoring.'
                : 'Try clearing filters.'
            }
            action={
              canAdd && scopedCameras.length === 0 ? (
                <Button leftIcon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
                  Add camera
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map(cam => (
              <CameraCard
                key={cam.id}
                camera={cam}
                latestAlert={latestAlertByCameraId.get(cam.id)}
              />
            ))}
          </div>
        )}
      </div>

      <AddCameraDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
