import { useParams, useNavigate, Link } from 'react-router-dom'
import { X, MonitorSmartphone, Camera as CameraIcon } from 'lucide-react'
import { Button, EmptyState } from '@/components/user-shared'
import { LiveTile } from '../components/LiveTile'
import { useCamerasStore } from '@/stores/cameras.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useRoleScope } from '@/hooks/useRoleScope'

/**
 * Fullscreen single-camera view — the landing point for deep links from
 * WhatsApp (vision://live/camera/:cameraId).
 */
export const LiveFullscreenPage = () => {
  const { cameraId } = useParams<{ cameraId: string }>()
  const navigate = useNavigate()
  const camera = useCamerasStore(s => s.cameras.find(c => c.id === cameraId))
  const zones = useCamerasStore(s =>
    s.zones.filter(z => z.cameraId === cameraId),
  )
  const mac = useHierarchyStore(s =>
    camera ? s.macs.find(m => m.id === camera.macId) : undefined,
  )
  const { filterCameras } = useRoleScope()

  if (!camera) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black p-6">
        <EmptyState
          icon={CameraIcon}
          title="Camera not found"
          description="This camera may have been removed or you don't have access."
          action={
            <Link to="/app/live">
              <Button variant="secondary">Back to Live</Button>
            </Link>
          }
        />
      </div>
    )
  }

  // Check visibility
  const visible = filterCameras([camera]).length > 0
  if (!visible) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black p-6">
        <EmptyState
          icon={CameraIcon}
          title="Access restricted"
          description="You don't have access to this camera."
          action={
            <Link to="/app/live">
              <Button variant="secondary">Back to Live</Button>
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/app/live')}
            aria-label="Close fullscreen"
            className="text-white hover:bg-white/10"
          >
            <X size={18} />
          </Button>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold">
              CH {String(camera.channelNumber).padStart(2, '0')} · {camera.name}
            </p>
            {mac && (
              <p className="truncate text-xs text-white/60">
                <MonitorSmartphone size={10} className="inline" /> {mac.displayName}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/app/devices/${camera.id}`}>
            <Button variant="secondary" size="sm">
              Details
            </Button>
          </Link>
          {camera.zones.length > 0 && (
            <Link to={`/app/cameras/${camera.id}/zones`}>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                Zones
              </Button>
            </Link>
          )}
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center p-2 md:p-6">
        <div className="w-full max-w-5xl">
          <LiveTile camera={camera} zones={zones} />
        </div>
      </div>
    </div>
  )
}
