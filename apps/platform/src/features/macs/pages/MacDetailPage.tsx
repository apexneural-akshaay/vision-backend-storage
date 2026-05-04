import { useParams, useNavigate, Link } from 'react-router-dom'
import { useState, useMemo } from 'react'
import { ArrowLeft, Settings, Trash2, Pencil, MonitorSmartphone, Video } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  Dialog,
  Input,
} from '@/components/user-shared'
import { HierarchyBreadcrumb } from '@/components/hierarchy/HierarchyBreadcrumb'
import { MacStatusBadge } from '../components/MacStatusBadge'
import { MacHealthPanel } from '../components/MacHealthPanel'
import { MacCameraGrid } from '../components/MacCameraGrid'
import { AddCameraDialog } from '@/features/user-devices/components/AddCameraDialog'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useAlertsStore } from '@/stores/alerts.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { can } from '@/lib/roleGuard'
import { ALERT_ICONS, SEVERITY_META } from '@/lib/alerts.helpers'
import { formatRelative, formatShortDate } from '@/lib/formatters'
import { usePipelinesStore } from '@/stores/pipelines.store'
import { MOCK_PIPELINES } from '@/data/mock/user-pipelines.mock'
import {
  HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
  PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
  GitBranch, type LucideIcon,
} from 'lucide-react'

export const MacDetailPage = () => {
  const { macId } = useParams<{ macId: string }>()
  const navigate = useNavigate()
  const mac = useHierarchyStore(s => s.macs.find(m => m.id === macId))
  const updateMac = useHierarchyStore(s => s.updateMac)
  const unpairMac = useHierarchyStore(s => s.unpairMac)
  const allCameras = useCamerasStore(s => s.cameras)
  const cameras = useMemo(() => allCameras.filter(c => c.macId === macId), [allCameras, macId])
  const removeCamerasForMac = useCamerasStore(s => s.removeCamerasForMac)
  const alerts = useAlertsStore(s => s.alerts)
  const user = useAuthStore(s => s.user)
  const [renameOpen, setRenameOpen] = useState(false)
  const [newName, setNewName] = useState(mac?.displayName ?? '')
  const [addOpen, setAddOpen] = useState(false)
  const [addChannel, setAddChannel] = useState<number | undefined>()

  if (!mac) {
    return (
      <div className="p-6">
        <EmptyState
          icon={MonitorSmartphone}
          title="Mac unit not found"
          action={
            <Link to="/app/macs">
              <Button variant="secondary">Back to Mac Units</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const cameraPipelinesMap = usePipelinesStore(s => s.cameraPipelines)

  // Build a map: pipelineId → count of cameras on this Mac running it
  const pipelineDeployments = useMemo(() => {
    const map: Record<string, number> = {}
    for (const cam of cameras) {
      const pids = cameraPipelinesMap[cam.id] ?? []
      for (const pid of pids) {
        map[pid] = (map[pid] ?? 0) + 1
      }
    }
    return map
  }, [cameras, cameraPipelinesMap])

  const deployedPipelines = MOCK_PIPELINES.filter(p => pipelineDeployments[p.id] > 0)

  const macAlerts = alerts
    .filter(a => a.macId === mac.id)
    .slice(0, 10)

  const canManage = can(user?.role, 'manage_macs')

  const handleUnpair = () => {
    if (!confirm(`Unpair "${mac.displayName}"? All ${cameras.length} cameras will be removed.`)) return
    removeCamerasForMac(mac.id)
    unpairMac(mac.id)
    toast.success(`Unpaired ${mac.displayName}`)
    navigate('/app/macs', { replace: true })
  }

  const handleRename = () => {
    if (newName.trim().length < 2) {
      toast.error('Enter a valid name')
      return
    }
    updateMac(mac.id, { displayName: newName.trim() })
    setRenameOpen(false)
    toast.success('Mac renamed')
  }

  return (
    <div>
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="cursor-pointer flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-50">
                {mac.displayName}
              </h1>
              <MacStatusBadge status={mac.status} />
            </div>
            <HierarchyBreadcrumb
              regionId={mac.regionId}
              branchId={mac.branchId}
              trail={[{ label: mac.displayName }]}
              className="mt-1"
            />
          </div>
          <div className="flex items-center gap-1">
            {canManage && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Pencil size={14} />}
                  onClick={() => {
                    setNewName(mac.displayName)
                    setRenameOpen(true)
                  }}
                >
                  Rename
                </Button>
                <Link to={`/app/macs/${mac.id}/connectivity`}>
                  <Button size="sm" variant="secondary" leftIcon={<Settings size={14} />}>
                    Connectivity
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Trash2 size={14} />}
                  onClick={handleUnpair}
                  className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  Unpair
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
        <MacHealthPanel mac={mac} />

        <Card>
          <CardHeader>
            <CardTitle>Cameras on this Mac</CardTitle>
            <Link to="/app/live">
              <Button size="sm" variant="secondary" leftIcon={<Video size={14} />}>
                View in Live grid
              </Button>
            </Link>
          </CardHeader>
          <CardBody>
            <MacCameraGrid
              mac={mac}
              cameras={cameras}
              onAddChannel={ch => { setAddChannel(ch); setAddOpen(true) }}
            />
          </CardBody>
        </Card>

        {/* Deployed Pipelines */}
        <Card>
          <CardHeader>
            <CardTitle>
              <GitBranch size={15} className="mr-1.5 inline text-brand-500" />
              Deployed Pipelines
            </CardTitle>
          </CardHeader>
          <CardBody>
            {deployedPipelines.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-400">
                No pipelines deployed — assign pipelines to cameras to see them here.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {deployedPipelines.map(pipeline => {
                  const ICON_MAP_LOCAL: Record<string, LucideIcon> = {
                    HardHat, ShieldAlert, Flame, Users, Timer, ScanLine, Car,
                    PersonStanding, UserCheck, ArrowLeftRight, Hash, EyeOff,
                  }
                  const Icon = ICON_MAP_LOCAL[pipeline.iconName] ?? GitBranch
                  const count = pipelineDeployments[pipeline.id]
                  return (
                    <div
                      key={pipeline.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm dark:border-brand-800 dark:bg-brand-500/10"
                    >
                      <Icon size={13} className="text-brand-600 dark:text-brand-400" />
                      <span className="font-medium text-brand-700 dark:text-brand-300">{pipeline.name}</span>
                      <span className="text-xs text-brand-500">{count} cam{count > 1 ? 's' : ''}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </CardBody>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent alerts</CardTitle>
            </CardHeader>
            <CardBody className="!p-0">
              {macAlerts.length === 0 ? (
                <p className="px-5 py-6 text-center text-sm text-gray-500">
                  No recent alerts on this Mac.
                </p>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {macAlerts.map(a => {
                    const Icon = ALERT_ICONS[a.type]
                    const meta = SEVERITY_META[a.severity]
                    return (
                      <li
                        key={a.id}
                        className="flex items-start gap-3 px-5 py-3 text-sm"
                      >
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.bgClass}`}>
                          <Icon size={14} className={meta.iconClass} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-gray-900 dark:text-gray-50">
                            {a.title}
                          </p>
                          <p className="truncate text-xs text-gray-500">
                            {formatRelative(a.timestamp)} · {a.status}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System info</CardTitle>
            </CardHeader>
            <CardBody>
              <dl className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                <Row label="Mac ID" value={<span className="font-mono text-xs">{mac.id}</span>} />
                <Row label="Model" value={mac.model} />
                <Row label="Serial" value={<span className="font-mono text-xs">{mac.serialNumber}</span>} />
                <Row label="IP address" value={<span className="font-mono text-xs">{mac.ipAddress}</span>} />
                <Row label="Agent version" value={`v${mac.version}`} />
                <Row label="Inference engine" value={mac.inferenceEngine} />
                <Row label="Paired" value={formatShortDate(mac.pairedAt)} />
                <Row label="Last heartbeat" value={formatRelative(mac.lastHeartbeat)} />
              </dl>
            </CardBody>
          </Card>
        </div>
      </div>

      <AddCameraDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        defaultMacId={mac.id}
        defaultChannel={addChannel}
      />

      <Dialog
        open={renameOpen}
        onClose={() => setRenameOpen(false)}
        title="Rename Mac"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRename}>Save</Button>
          </div>
        }
      >
        <Input
          label="Display name"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          autoFocus
        />
      </Dialog>
    </div>
  )
}

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-3 py-2">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="text-right text-gray-900 dark:text-gray-50">{value}</dd>
  </div>
)
